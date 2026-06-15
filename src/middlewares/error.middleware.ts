// src/middlewares/error.middleware.ts
// Global Express error-handling middleware.
// This MUST be the last middleware registered in app.ts (after all routes).
// It catches all errors passed via next(err) from controllers or async handlers.

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/errors';
import { sendError } from '../utils/response';
import { env } from '../config/env';

export const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  // next is required for Express to recognize this as an error handler
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  // ── Zod Validation Error ────────────────────────────────────────────────────
  // Occurs when Zod schema parsing fails in validate middleware.
  if (err instanceof ZodError) {
    sendError(
      res,
      'Validation failed',
      422,
      err.flatten().fieldErrors
    );
    return;
  }

  // ── Prisma Known Request Error ──────────────────────────────────────────────
  // Covers unique constraint violations, foreign key errors, etc.
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      // Unique constraint violation (e.g., duplicate email or walletNumber)
      const fields = (err.meta?.target as string[])?.join(', ') ?? 'field';
      sendError(res, `A record with this ${fields} already exists.`, 409);
      return;
    }

    if (err.code === 'P2025') {
      // Record not found (e.g., delete/update on non-existent record)
      sendError(res, 'Record not found.', 404);
      return;
    }

    // Generic Prisma error
    sendError(res, 'Database error.', 500);
    return;
  }

  // ── Operational Application Error ──────────────────────────────────────────
  // Our custom AppError hierarchy (NotFoundError, BadRequestError, etc.)
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode);
    return;
  }

  // ── Unknown / Unexpected Error ──────────────────────────────────────────────
  // Never expose internal error details in production.
  const message =
    env.NODE_ENV === 'development' && err instanceof Error
      ? err.message
      : 'An unexpected internal server error occurred.';

  if (env.NODE_ENV !== 'test') {
    console.error('[Unhandled Error]', err);
  }

  sendError(res, message, 500);
};
