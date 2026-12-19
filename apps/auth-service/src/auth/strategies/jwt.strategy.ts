import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { JwtUserPayload } from '@nexus/shared-types';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
      issuer: configService.get<string>('JWT_ISSUER', 'nexus-auth-service'),
      audience: configService.get<string>('JWT_AUDIENCE', 'nexus-platform'),
    });
  }

  validate(payload: JwtUserPayload): JwtUserPayload {
    if (!payload.sub || !payload.email || !payload.role) {
      throw new UnauthorizedException({
        code: 'INVALID_TOKEN_PAYLOAD',
        message: 'Invalid authentication token payload.',
      });
    }
    return payload;
  }
}
