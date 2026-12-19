import { baseServiceEnvSchema, jwtEnvSchema, mongoEnvSchema, validateEnv } from '@nexus/configuration';
import { z } from 'zod';

const notificationEnvSchema = baseServiceEnvSchema.merge(mongoEnvSchema).merge(jwtEnvSchema).extend({
  PORT: z.coerce.number().int().positive().default(4601),
  SERVICE_NAME: z.string().default('notification-service'),
  CORS_ALLOWED_ORIGINS: z.string().default('http://localhost:3000,http://localhost:4000'),
});

export function loadNotificationEnv() {
  return validateEnv(notificationEnvSchema);
}
