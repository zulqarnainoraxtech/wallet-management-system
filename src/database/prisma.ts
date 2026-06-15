// src/database/prisma.ts
// Singleton Prisma Client instance.
// Using a singleton prevents exhausting the database connection pool
// by creating multiple PrismaClient instances (especially in development
// with hot reloading).

import { PrismaClient } from '@prisma/client';
import { env } from '../config/env';

// Extend globalThis to hold our singleton in development
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

const createPrismaClient = (): PrismaClient => {
  return new PrismaClient({
    log:
      env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });
};

// In production, always create a fresh client.
// In development, reuse the global instance across hot reloads.
export const prisma: PrismaClient =
  env.NODE_ENV === 'production'
    ? createPrismaClient()
    : (globalThis.__prisma ?? (globalThis.__prisma = createPrismaClient()));
