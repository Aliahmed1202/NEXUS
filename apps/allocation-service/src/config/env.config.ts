import { baseServiceEnvSchema, jwtEnvSchema, mongoEnvSchema, validateEnv } from '@nexus/configuration';
import { z } from 'zod';

const allocationEnvSchema = baseServiceEnvSchema.merge(mongoEnvSchema).merge(jwtEnvSchema).extend({
  PORT: z.coerce.number().int().positive().default(4502),
  SERVICE_NAME: z.string().default('allocation-service'),
  WEBHOOK_SECRET: z.string().min(16).default('dev-webhook-secret-change-me-32chars'),
  CORS_ALLOWED_ORIGINS: z.string().default('http://localhost:3000,http://localhost:4000'),
});

export function loadAllocationEnv() {
  return validateEnv(allocationEnvSchema);
}
