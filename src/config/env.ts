// src/config/env.ts
// Validates and exports all environment variables using Zod.
// Fails fast at startup if any required variable is missing or invalid.

import { z } from 'zod';
import dotenv from 'dotenv';

// Load .env file before validation
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z
    .string()
    .default('3000')
    .transform((val) => parseInt(val, 10)),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required'),
});

// Parse and validate — throws ZodError if validation fails
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
