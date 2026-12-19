import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtUserPayload, UserRole } from '@nexus/shared-types';
import { ROLES_KEY } from '../decorators/auth.decorators';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;
    const req = context.switchToHttp().getRequest<{ user?: JwtUserPayload }>();
    if (!req.user || !required.includes(req.user.role)) {
      throw new ForbiddenException({ code: 'FORBIDDEN_ROLE', message: 'Insufficient role permissions.' });
    }
    return true;
  }
}
