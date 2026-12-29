import 'dotenv/config';
import { z } from 'zod';

const EXAMPLE_SECRET = 'local-development-secret-change-me-before-deploying';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://'),
    JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.JWT_SECRET !== EXAMPLE_SECRET, {
    path: ['JWT_SECRET'],
    message: 'must not be the example value in production',
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(`Invalid environment. Check backend/.env\n${details}`);
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';
