// src/modules/transaction/transaction.validation.ts
// Zod schemas for Transaction module request validation (pagination).

import { z } from 'zod';

export const paginationSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10)),
});

export type PaginationInput = z.infer<typeof paginationSchema>;
