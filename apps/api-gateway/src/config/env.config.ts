import { baseServiceEnvSchema, jwtEnvSchema, validateEnv } from '@nexus/configuration';
import { z } from 'zod';

const gatewayEnvSchema = baseServiceEnvSchema.merge(jwtEnvSchema).extend({
  PORT: z.coerce.number().int().positive().default(4000),
  SERVICE_NAME: z.string().default('api-gateway'),
  CORS_ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
  GATEWAY_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
  AUTH_SERVICE_URL: z.string().url().default('http://localhost:4001'),
  INCIDENT_SERVICE_URL: z.string().url().default('http://localhost:4101'),
  RISK_SERVICE_URL: z.string().url().default('http://localhost:4102'),
  DEVICE_SERVICE_URL: z.string().url().default('http://localhost:4201'),
  TELEMETRY_SERVICE_URL: z.string().url().default('http://localhost:4202'),
  DISPATCH_SERVICE_URL: z.string().url().default('http://localhost:4301'),
  TEAM_SERVICE_URL: z.string().url().default('http://localhost:4302'),
  LOCATION_SERVICE_URL: z.string().url().default('http://localhost:4401'),
  ROUTE_SERVICE_URL: z.string().url().default('http://localhost:4402'),
  RESOURCE_SERVICE_URL: z.string().url().default('http://localhost:4501'),
  ALLOCATION_SERVICE_URL: z.string().url().default('http://localhost:4502'),
  NOTIFICATION_SERVICE_URL: z.string().url().default('http://localhost:4601'),
  ANALYTICS_SERVICE_URL: z.string().url().default('http://localhost:4602'),
});

export type GatewayEnvConfig = z.infer<typeof gatewayEnvSchema>;

export function loadGatewayEnv(): GatewayEnvConfig {
  return validateEnv(gatewayEnvSchema);
}
