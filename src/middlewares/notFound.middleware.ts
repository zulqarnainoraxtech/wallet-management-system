// src/middlewares/notFound.middleware.ts
// Catches all requests that didn't match any defined route.
// Must be registered AFTER all routers but BEFORE the error middleware.

import { Request, Response } from 'express';
import { sendError } from '../utils/response';

export const notFoundMiddleware = (req: Request, res: Response): void => {
  sendError(
    res,
    `Route ${req.method} ${req.originalUrl} not found.`,
    404
  );
};
