// src/utils/errors.ts
// Custom error hierarchy for the application.
// All custom errors extend AppError which carries an HTTP status code,
// allowing the global error handler to respond appropriately without
// needing instanceof checks for every possible error type.

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    // Maintains proper stack trace for where our error was thrown
    Error.captureStackTrace(this, this.constructor);

    // Restore prototype chain (required for custom errors extending built-ins)
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * 404 Not Found — resource does not exist.
 * @example throw new NotFoundError('User not found')
 */
export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

/**
 * 400 Bad Request — invalid input or business rule violation.
 * @example throw new BadRequestError('Insufficient balance')
 */
export class BadRequestError extends AppError {
  constructor(message = 'Bad request') {
    super(message, 400);
  }
}

/**
 * 409 Conflict — resource already exists or state conflict.
 * @example throw new ConflictError('Email already in use')
 */
export class ConflictError extends AppError {
  constructor(message = 'Conflict') {
    super(message, 409);
  }
}
