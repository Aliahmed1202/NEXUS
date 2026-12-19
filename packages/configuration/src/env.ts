import { z } from 'zod';

export const baseServiceEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive(),
  SERVICE_NAME: z.string().min(1),
  SERVICE_VERSION: z.string().default('1.0.0'),
});

export const mongoEnvSchema = z.object({
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
});

export const jwtEnvSchema = z.object({
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_ISSUER: z.string().default('nexus-auth-service'),
  JWT_AUDIENCE: z.string().default('nexus-platform'),
  JWT_ACCESS_EXPIRATION: z.string().default('15m'),
  JWT_REFRESH_EXPIRATION: z.string().default('7d'),
});

export const rabbitmqEnvSchema = z.object({
  RABBITMQ_URL: z.string().min(1).default('amqp://guest:guest@localhost:5672'),
});

export const redisEnvSchema = z.object({
  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),
});

export function validateEnv<T extends z.ZodTypeAny>(
  schema: T,
  env: Record<string, unknown> = process.env,
): z.infer<T> {
  const result = schema.safeParse(env);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Environment validation failed: ${details}`);
  }
  return result.data;
}
