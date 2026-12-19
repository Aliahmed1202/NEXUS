import { baseServiceEnvSchema, jwtEnvSchema, mongoEnvSchema, validateEnv } from '@nexus/configuration';
import { z } from 'zod';

const analyticsEnvSchema = baseServiceEnvSchema.merge(mongoEnvSchema).merge(jwtEnvSchema).extend({
  PORT: z.coerce.number().int().positive().default(4602),
  SERVICE_NAME: z.string().default('analytics-service'),
  CORS_ALLOWED_ORIGINS: z.string().default('http://localhost:3000,http://localhost:4000'),
});

export function loadAnalyticsEnv() {
  return validateEnv(analyticsEnvSchema);
}
