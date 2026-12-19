import {
  baseServiceEnvSchema,
  jwtEnvSchema,
  mongoEnvSchema,
  validateEnv,
} from '@nexus/configuration';
import { z } from 'zod';

const authEnvSchema = baseServiceEnvSchema
  .merge(mongoEnvSchema)
  .merge(jwtEnvSchema)
  .extend({
    PORT: z.coerce.number().int().positive().default(4001),
    SERVICE_NAME: z.string().default('auth-service'),
    CORS_ALLOWED_ORIGINS: z.string().default('http://localhost:3000,http://localhost:4000'),
  });

export type AuthEnvConfig = z.infer<typeof authEnvSchema>;

export function loadAuthEnv(): AuthEnvConfig {
  return validateEnv(authEnvSchema);
}
