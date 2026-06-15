// src/utils/response.ts
// Standardized API response helpers.
// All endpoints should use these helpers to ensure consistent response shape
// across the entire API surface.

import { Response } from 'express';

interface SuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

interface PaginatedResponse<T> {
  success: true;
  message: string;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface ErrorResponse {
  success: false;
  message: string;
  errors?: unknown;
}

/**
 * Sends a standardized success response.
 */
export const sendSuccess = <T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200
): Response<SuccessResponse<T>> => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Sends a standardized paginated success response.
 */
export const sendPaginated = <T>(
  res: Response,
  data: T[],
  total: number,
  page: number,
  limit: number,
  message = 'Success'
): Response<PaginatedResponse<T>> => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

/**
 * Sends a standardized error response.
 */
export const sendError = (
  res: Response,
  message: string,
  statusCode = 500,
  errors?: unknown
): Response<ErrorResponse> => {
  // Build body explicitly to avoid spread-of-unknown TS error
  const body: ErrorResponse = { success: false, message };
  if (errors !== undefined) {
    body.errors = errors;
  }
  return res.status(statusCode).json(body);
};
