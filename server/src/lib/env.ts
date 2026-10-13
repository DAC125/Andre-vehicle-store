import { z } from 'zod';

const envSchema = z.object({
  JWT_SECRET: z.string().min(32),
  NODE_ENV: z.string().default('development'),
});

export const env = envSchema.parse(process.env);