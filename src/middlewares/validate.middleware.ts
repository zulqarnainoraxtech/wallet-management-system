// src/middlewares/validate.middleware.ts
// Zod-based request validation middleware factory.
// Usage: router.post('/', validate(myZodSchema), controller)
//
// The middleware validates req.body against the provided schema.
// On success, replaces req.body with the parsed (type-safe) output.
// On failure, forwards the ZodError to the global error handler.

import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

/**
 * Creates an Express middleware that validates req.body against a Zod schema.
 * @param schema - The Zod schema to validate against
 */
export const validate =
  <T>(schema: ZodSchema<T>) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      // Parse and replace body with the validated, type-coerced output
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(error);
      } else {
        next(error);
      }
    }
  };
