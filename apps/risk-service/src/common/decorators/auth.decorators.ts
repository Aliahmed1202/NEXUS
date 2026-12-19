import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { JwtUserPayload, UserRole } from '@nexus/shared-types';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtUserPayload =>
    ctx.switchToHttp().getRequest<{ user: JwtUserPayload }>().user,
);
