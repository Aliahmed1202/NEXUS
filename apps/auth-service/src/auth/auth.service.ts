import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { AuthTokensResponse, UserProfile } from '@nexus/api-contracts';
import { JwtUserPayload, PaginatedResult, UserRole } from '@nexus/shared-types';
import * as bcrypt from 'bcryptjs';
import { createHash, randomUUID } from 'crypto';
import { Model, Types } from 'mongoose';
import {
  ChangePasswordDto,
  ListUsersQueryDto,
  LoginDto,
  RegisterDto,
} from './dto/auth.dto';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema';
import { LoginAttempt, LoginAttemptDocument } from './schemas/login-attempt.schema';
import { RefreshToken, RefreshTokenDocument } from './schemas/refresh-token.schema';
import { Role, RoleDocument } from './schemas/role.schema';
import { User, UserDocument } from './schemas/user.schema';

const DEFAULT_ROLES: Array<{ name: UserRole; description: string; permissions: string[] }> = [
  {
    name: UserRole.SUPER_ADMIN,
    description: 'Full system administration, user management, and audit access',
    permissions: ['*'],
  },
  {
    name: UserRole.COMMAND_CENTER_OPERATOR,
    description: 'Monitor and manage incidents, request response, coordinate operations',
    permissions: ['incidents:write', 'dispatch:write', 'notifications:read', 'geo:read'],
  },
  {
    name: UserRole.INCIDENT_ANALYST,
    description: 'Analyze incidents, review risk assessments, access historical data',
    permissions: ['incidents:read', 'risks:write', 'analytics:read'],
  },
  {
    name: UserRole.RESPONSE_TEAM_LEADER,
    description: 'Manage assigned teams, update operational status, complete tasks',
    permissions: ['teams:write', 'dispatch:update', 'routes:read'],
  },
  {
    name: UserRole.RESOURCE_MANAGER,
    description: 'Manage inventory, approve allocations, monitor resource availability',
    permissions: ['resources:write', 'allocations:write'],
  },
  {
    name: UserRole.OBSERVER,
    description: 'Read-only access to authorized dashboards and reports',
    permissions: ['dashboards:read', 'reports:read'],
  },
];

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Role.name) private readonly roleModel: Model<RoleDocument>,
    @InjectModel(RefreshToken.name) private readonly refreshTokenModel: Model<RefreshTokenDocument>,
    @InjectModel(LoginAttempt.name) private readonly loginAttemptModel: Model<LoginAttemptDocument>,
    @InjectModel(AuditLog.name) private readonly auditLogModel: Model<AuditLogDocument>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      for (const role of DEFAULT_ROLES) {
        await this.roleModel.updateOne(
          { name: role.name },
          { $setOnInsert: role },
          { upsert: true },
        );
      }
    } catch (error) {
      this.logger.warn(
        `Skipping default role seeding during startup: ${(error as Error).message}`,
      );
    }
  }

  async register(
    dto: RegisterDto,
    correlationId?: string,
    actorRole?: UserRole,
  ): Promise<UserProfile> {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const existing = await this.userModel.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      throw new ConflictException({
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'An account with this email already exists.',
      });
    }

    const totalUsers = await this.userModel.countDocuments();
    let assignedRole = UserRole.OBSERVER;
    if (totalUsers === 0) {
      // First user in an empty database bootstraps as SUPER_ADMIN
      assignedRole = UserRole.SUPER_ADMIN;
    } else if (actorRole === UserRole.SUPER_ADMIN && dto.role) {
      assignedRole = dto.role;
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const created = await this.userModel.create({
      email: normalizedEmail,
      passwordHash,
      fullName: dto.fullName.trim(),
      role: assignedRole,
      isActive: true,
    });

    await this.recordAudit('USER_REGISTERED', created._id.toString(), created._id.toString(), {
      role: assignedRole,
    }, correlationId);

    return this.toUserProfile(created);
  }

  async login(
    dto: LoginDto,
    meta: { ipAddress?: string; userAgent?: string; correlationId?: string } = {},
  ): Promise<AuthTokensResponse> {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const user = await this.userModel.findOne({ email: normalizedEmail });

    if (!user) {
      await this.recordLoginAttempt(normalizedEmail, false, 'USER_NOT_FOUND', meta.ipAddress);
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      await this.recordLoginAttempt(normalizedEmail, false, 'ACCOUNT_DISABLED', meta.ipAddress);
      throw new UnauthorizedException({
        code: 'ACCOUNT_DISABLED',
        message: 'Your account is deactivated. Contact an administrator.',
      });
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      await this.recordLoginAttempt(normalizedEmail, false, 'INVALID_PASSWORD', meta.ipAddress);
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    await this.recordLoginAttempt(normalizedEmail, true, undefined, meta.ipAddress);
    const tokens = await this.issueTokenPair(user, meta);
    await this.recordAudit('USER_LOGIN', user._id.toString(), user._id.toString(), {}, meta.correlationId);

    return tokens;
  }

  async refresh(
    refreshToken: string,
    meta: { ipAddress?: string; userAgent?: string; correlationId?: string } = {},
  ): Promise<AuthTokensResponse> {
    if (!refreshToken) {
      throw new UnauthorizedException({
        code: 'MISSING_REFRESH_TOKEN',
        message: 'Refresh token is required.',
      });
    }

    let decoded: JwtUserPayload;
    try {
      decoded = await this.jwtService.verifyAsync<JwtUserPayload>(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
        issuer: this.configService.get<string>('JWT_ISSUER', 'nexus-auth-service'),
        audience: this.configService.get<string>('JWT_AUDIENCE', 'nexus-platform'),
      });
    } catch {
      throw new UnauthorizedException({
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Refresh token is invalid or expired.',
      });
    }

    if (!decoded.jti) {
      throw new UnauthorizedException({
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Refresh token is missing token identifier.',
      });
    }

    const stored = await this.refreshTokenModel.findOne({ jti: decoded.jti });
    if (!stored) {
      throw new UnauthorizedException({
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Refresh token session not found.',
      });
    }

    if (stored.revokedAt) {
      // Token reuse detected — revoke all active refresh tokens for this user
      await this.refreshTokenModel.updateMany(
        { userId: stored.userId, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
      throw new UnauthorizedException({
        code: 'REFRESH_TOKEN_REUSED',
        message: 'Refresh token has already been used or revoked.',
      });
    }

    const incomingHash = this.hashToken(refreshToken);
    if (incomingHash !== stored.tokenHash) {
      throw new UnauthorizedException({
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Refresh token signature mismatch.',
      });
    }

    const user = await this.userModel.findById(stored.userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException({
        code: 'ACCOUNT_DISABLED',
        message: 'Account is unavailable or deactivated.',
      });
    }

    const nextTokens = await this.issueTokenPair(user, meta, stored.jti);
    await this.recordAudit('TOKEN_REFRESHED', user._id.toString(), user._id.toString(), {}, meta.correlationId);

    return nextTokens;
  }

  async logout(refreshToken?: string, userId?: string, correlationId?: string): Promise<{ loggedOut: true }> {
    if (refreshToken) {
      const tokenHash = this.hashToken(refreshToken);
      await this.refreshTokenModel.updateOne(
        { tokenHash, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
    } else if (userId) {
      await this.refreshTokenModel.updateMany(
        { userId: new Types.ObjectId(userId), revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
    }

    if (userId) {
      await this.recordAudit('USER_LOGOUT', userId, userId, {}, correlationId);
    }

    return { loggedOut: true };
  }

  async getMe(userId: string): Promise<UserProfile> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Authenticated user not found.',
      });
    }
    return this.toUserProfile(user);
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    correlationId?: string,
  ): Promise<{ changed: true }> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found.',
      });
    }

    const matches = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException({
        code: 'INVALID_CURRENT_PASSWORD',
        message: 'Current password is incorrect.',
      });
    }

    user.passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await user.save();

    // Revoke all existing refresh tokens on password change
    await this.refreshTokenModel.updateMany(
      { userId: user._id, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );

    await this.recordAudit('PASSWORD_CHANGED', userId, userId, {}, correlationId);
    return { changed: true };
  }

  async listUsers(query: ListUsersQueryDto): Promise<PaginatedResult<UserProfile>> {
    const filter: Record<string, unknown> = {};
    if (query.search && query.search.trim().length > 0) {
      const regex = new RegExp(query.search.trim(), 'i');
      filter.$or = [{ email: regex }, { fullName: regex }];
    }

    const skip = (query.page - 1) * query.limit;
    const [docs, total] = await Promise.all([
      this.userModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
      this.userModel.countDocuments(filter),
    ]);

    return {
      items: docs.map((doc) => this.toUserProfile(doc)),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async updateUserStatus(
    targetUserId: string,
    isActive: boolean,
    actorId: string,
    correlationId?: string,
  ): Promise<UserProfile> {
    const user = await this.userModel.findByIdAndUpdate(
      targetUserId,
      { $set: { isActive } },
      { new: true },
    );
    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Target user not found.',
      });
    }

    if (!isActive) {
      await this.refreshTokenModel.updateMany(
        { userId: user._id, revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
    }

    await this.recordAudit(
      'USER_STATUS_UPDATED',
      actorId,
      targetUserId,
      { isActive },
      correlationId,
    );

    return this.toUserProfile(user);
  }

  async updateUserRole(
    targetUserId: string,
    role: UserRole,
    actorId: string,
    correlationId?: string,
  ): Promise<UserProfile> {
    const user = await this.userModel.findByIdAndUpdate(
      targetUserId,
      { $set: { role } },
      { new: true },
    );
    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Target user not found.',
      });
    }

    await this.recordAudit(
      'USER_ROLE_UPDATED',
      actorId,
      targetUserId,
      { role },
      correlationId,
    );

    return this.toUserProfile(user);
  }

  private async issueTokenPair(
    user: UserDocument,
    meta: { ipAddress?: string; userAgent?: string },
    rotatedFromJti?: string,
  ): Promise<AuthTokensResponse> {
    const accessExpiresIn = this.configService.get<string>('JWT_ACCESS_EXPIRATION', '15m');
    const refreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d');
    const jti = randomUUID();

    const basePayload: JwtUserPayload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(basePayload, { expiresIn: accessExpiresIn }),
      this.jwtService.signAsync({ ...basePayload, jti }, { expiresIn: refreshExpiresIn }),
    ]);

    const expiresAt = new Date(Date.now() + this.parseDurationMs(refreshExpiresIn));

    if (rotatedFromJti) {
      await this.refreshTokenModel.updateOne(
        { jti: rotatedFromJti },
        { $set: { revokedAt: new Date(), replacedByJti: jti } },
      );
    }

    await this.refreshTokenModel.create({
      userId: user._id,
      jti,
      tokenHash: this.hashToken(refreshToken),
      expiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: accessExpiresIn,
      user: this.toUserProfile(user),
    };
  }

  private toUserProfile(user: UserDocument): UserProfile {
    return {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt?.toISOString(),
      createdAt: user.createdAt ? user.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: user.updatedAt ? user.updatedAt.toISOString() : new Date().toISOString(),
    };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private parseDurationMs(value: string): number {
    const match = /^(\d+)([smhd])$/.exec(value.trim());
    if (!match) {
      return 7 * 24 * 60 * 60 * 1000;
    }
    const amount = Number(match[1]);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return amount * multipliers[unit];
  }

  private async recordLoginAttempt(
    email: string,
    success: boolean,
    reason?: string,
    ipAddress?: string,
  ): Promise<void> {
    await this.loginAttemptModel.create({
      email,
      success,
      reason,
      ipAddress,
      timestamp: new Date(),
    });
  }

  private async recordAudit(
    action: string,
    actorId: string | undefined,
    targetId: string | undefined,
    metadata: Record<string, unknown>,
    correlationId?: string,
  ): Promise<void> {
    await this.auditLogModel.create({
      action,
      actorId,
      targetId,
      metadata,
      correlationId,
      timestamp: new Date(),
    });
  }
}
