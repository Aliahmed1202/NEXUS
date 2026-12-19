import { ConflictException, ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@nexus/shared-types';
import * as bcrypt from 'bcryptjs';
import { createHash } from 'crypto';
import { Types } from 'mongoose';
import { AuthService } from '../src/auth/auth.service';
import { RolesGuard } from '../src/common/guards/roles.guard';

describe('AuthService', () => {
  let service: AuthService;
  let userModel: Record<string, jest.Mock>;
  let roleModel: Record<string, jest.Mock>;
  let refreshTokenModel: Record<string, jest.Mock>;
  let loginAttemptModel: Record<string, jest.Mock>;
  let auditLogModel: Record<string, jest.Mock>;
  let jwtService: { signAsync: jest.Mock; verifyAsync: jest.Mock };
  let configService: { get: jest.Mock; getOrThrow: jest.Mock };

  beforeEach(() => {
    userModel = {
      findOne: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      countDocuments: jest.fn(),
      create: jest.fn(),
      find: jest.fn(),
    };
    roleModel = { updateOne: jest.fn() };
    refreshTokenModel = {
      create: jest.fn(),
      findOne: jest.fn(),
      updateOne: jest.fn(),
      updateMany: jest.fn(),
    };
    loginAttemptModel = { create: jest.fn() };
    auditLogModel = { create: jest.fn() };

    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
      verifyAsync: jest.fn(),
    };

    configService = {
      get: jest.fn((key: string, fallback?: string) => fallback ?? 'test-value'),
      getOrThrow: jest.fn(() => 'super-secret-jwt-key-for-testing-12345'),
    };

    service = new AuthService(
      userModel as never,
      roleModel as never,
      refreshTokenModel as never,
      loginAttemptModel as never,
      auditLogModel as never,
      jwtService as unknown as JwtService,
      configService as unknown as ConfigService,
    );
  });

  describe('register', () => {
    it('bootstraps the first user as SUPER_ADMIN', async () => {
      const id = new Types.ObjectId();
      userModel.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(null) });
      userModel.countDocuments.mockResolvedValue(0);
      userModel.create.mockResolvedValue({
        _id: id,
        email: 'admin@nexus.city',
        fullName: 'Root Admin',
        role: UserRole.SUPER_ADMIN,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.register({
        email: 'admin@nexus.city',
        password: 'Password123!',
        fullName: 'Root Admin',
      });

      expect(result.role).toBe(UserRole.SUPER_ADMIN);
      expect(result.email).toBe('admin@nexus.city');
      expect(auditLogModel.create).toHaveBeenCalled();
    });

    it('throws ConflictException if email already exists', async () => {
      userModel.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue({ _id: '1' }) });

      await expect(
        service.register({
          email: 'dup@nexus.city',
          password: 'Password123!',
          fullName: 'Dup User',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('issues access and refresh tokens for valid active user', async () => {
      const id = new Types.ObjectId();
      const passwordHash = await bcrypt.hash('Password123!', 4);
      const userDoc = {
        _id: id,
        email: 'op@nexus.city',
        passwordHash,
        fullName: 'Operator',
        role: UserRole.COMMAND_CENTER_OPERATOR,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        save: jest.fn().mockResolvedValue(true),
      };
      userModel.findOne.mockResolvedValue(userDoc);

      const res = await service.login({ email: 'op@nexus.city', password: 'Password123!' });

      expect(res.accessToken).toBe('signed-jwt-token');
      expect(res.refreshToken).toBe('signed-jwt-token');
      expect(res.user.role).toBe(UserRole.COMMAND_CENTER_OPERATOR);
      expect(refreshTokenModel.create).toHaveBeenCalled();
      expect(loginAttemptModel.create).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'op@nexus.city', success: true }),
      );
    });

    it('rejects inactive account', async () => {
      userModel.findOne.mockResolvedValue({
        _id: new Types.ObjectId(),
        email: 'disabled@nexus.city',
        isActive: false,
      });

      await expect(
        service.login({ email: 'disabled@nexus.city', password: 'Password123!' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('rejects wrong password', async () => {
      const passwordHash = await bcrypt.hash('CorrectPass123!', 4);
      userModel.findOne.mockResolvedValue({
        _id: new Types.ObjectId(),
        email: 'op@nexus.city',
        passwordHash,
        isActive: true,
      });

      await expect(
        service.login({ email: 'op@nexus.city', password: 'WrongPassword!' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refresh', () => {
    it('rotates valid refresh token and revokes the old one', async () => {
      const userId = new Types.ObjectId();
      const rawToken = 'valid-refresh-token';
      const tokenHash = createHash('sha256').update(rawToken).digest('hex');

      jwtService.verifyAsync.mockResolvedValue({
        sub: userId.toString(),
        email: 'op@nexus.city',
        role: UserRole.COMMAND_CENTER_OPERATOR,
        fullName: 'Operator',
        jti: 'jti-1',
      });
      refreshTokenModel.findOne.mockResolvedValue({
        userId,
        jti: 'jti-1',
        tokenHash,
        revokedAt: null,
      });
      userModel.findById.mockResolvedValue({
        _id: userId,
        email: 'op@nexus.city',
        fullName: 'Operator',
        role: UserRole.COMMAND_CENTER_OPERATOR,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await service.refresh(rawToken);
      expect(res.accessToken).toBe('signed-jwt-token');
      expect(refreshTokenModel.updateOne).toHaveBeenCalledWith(
        { jti: 'jti-1' },
        expect.objectContaining({ $set: expect.objectContaining({ revokedAt: expect.any(Date) }) }),
      );
    });

    it('revokes all user tokens when refresh token reuse is detected', async () => {
      const userId = new Types.ObjectId();
      jwtService.verifyAsync.mockResolvedValue({ sub: userId.toString(), jti: 'jti-reused' });
      refreshTokenModel.findOne.mockResolvedValue({
        userId,
        jti: 'jti-reused',
        revokedAt: new Date(),
      });

      await expect(service.refresh('reused-token')).rejects.toThrow(UnauthorizedException);
      expect(refreshTokenModel.updateMany).toHaveBeenCalledWith(
        { userId, revokedAt: null },
        expect.any(Object),
      );
    });
  });

  describe('logout & changePassword', () => {
    it('revokes refresh token on logout', async () => {
      const res = await service.logout('some-token', new Types.ObjectId().toString());
      expect(res.loggedOut).toBe(true);
      expect(refreshTokenModel.updateOne).toHaveBeenCalled();
    });

    it('updates password and revokes active tokens on changePassword', async () => {
      const id = new Types.ObjectId();
      const oldHash = await bcrypt.hash('OldPass123!', 4);
      const userDoc = {
        _id: id,
        passwordHash: oldHash,
        save: jest.fn().mockResolvedValue(true),
      };
      userModel.findById.mockResolvedValue(userDoc);

      const res = await service.changePassword(id.toString(), {
        currentPassword: 'OldPass123!',
        newPassword: 'NewPass456!',
      });

      expect(res.changed).toBe(true);
      expect(userDoc.save).toHaveBeenCalled();
      expect(refreshTokenModel.updateMany).toHaveBeenCalled();
    });
  });
});

describe('RolesGuard', () => {
  it('allows access when user has required role and denies otherwise', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([UserRole.SUPER_ADMIN]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const makeContext = (role: UserRole): ExecutionContext =>
      ({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({ user: { role } }),
        }),
      }) as unknown as ExecutionContext;

    expect(guard.canActivate(makeContext(UserRole.SUPER_ADMIN))).toBe(true);
    expect(() => guard.canActivate(makeContext(UserRole.OBSERVER))).toThrow(ForbiddenException);
  });
});
