import { baseServiceEnvSchema, jwtEnvSchema, mongoEnvSchema, validateEnv } from '@nexus/configuration';
import { z } from 'zod';

const incidentEnvSchema = baseServiceEnvSchema.merge(mongoEnvSchema).merge(jwtEnvSchema).extend({
  PORT: z.coerce.number().int().positive().default(4101),
  SERVICE_NAME: z.string().default('incident-service'),
  CORS_ALLOWED_ORIGINS: z.string().default('http://localhost:3000,http://localhost:4000'),
});

export function loadIncidentEnv() {
  return validateEnv(incidentEnvSchema);
}
