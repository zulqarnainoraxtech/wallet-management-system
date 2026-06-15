// src/utils/pagination.ts
// Parses and validates ?page and ?limit query parameters.
// Returns `skip` and `take` values ready for use with Prisma's
// findMany() pagination, along with the sanitized page/limit values.

export interface PaginationOptions {
  page: number;
  limit: number;
  skip: number;
  take: number;
}

/**
 * Parses pagination query params from Express request query object.
 * Defaults to page=1, limit=10, max limit is capped at 100.
 */
export const parsePagination = (query: {
  page?: unknown;
  limit?: unknown;
}): PaginationOptions => {
  const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, parseInt(String(query.limit ?? '10'), 10) || 10)
  );
  const skip = (page - 1) * limit;

  return { page, limit, skip, take: limit };
};
