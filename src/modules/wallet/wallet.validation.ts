// src/modules/wallet/wallet.validation.ts
// Zod schemas for Wallet module request validation.

import { z } from 'zod';
import { WalletStatus } from '@prisma/client';

export const createWalletSchema = z.object({
  userId: z
    .string({ required_error: 'userId is required' })
    .uuid('userId must be a valid UUID'),
  walletNumber: z
    .string()
    .min(6, 'Wallet number must be at least 6 characters')
    .max(30, 'Wallet number must not exceed 30 characters')
    .optional(),
});

export const updateWalletSchema = z.object({
  status: z.nativeEnum(WalletStatus, {
    errorMap: () => ({ message: 'Status must be ACTIVE or INACTIVE' }),
  }),
});

// Positive decimal amount — coerce string input if needed, must be > 0
const positiveAmount = z
  .number({ required_error: 'Amount is required', invalid_type_error: 'Amount must be a number' })
  .positive('Amount must be greater than 0')
  .multipleOf(0.01, 'Amount must have at most 2 decimal places');

export const depositSchema = z.object({
  amount: positiveAmount,
  description: z.string().max(255).optional(),
});

export const withdrawSchema = z.object({
  amount: positiveAmount,
  description: z.string().max(255).optional(),
});

export const transferSchema = z
  .object({
    fromWalletId: z
      .string({ required_error: 'fromWalletId is required' })
      .uuid('fromWalletId must be a valid UUID'),
    toWalletId: z
      .string({ required_error: 'toWalletId is required' })
      .uuid('toWalletId must be a valid UUID'),
    amount: positiveAmount,
    description: z.string().max(255).optional(),
  })
  .refine((data) => data.fromWalletId !== data.toWalletId, {
    message: 'Cannot transfer to the same wallet',
    path: ['toWalletId'],
  });

export type CreateWalletInput = z.infer<typeof createWalletSchema>;
export type UpdateWalletInput = z.infer<typeof updateWalletSchema>;
export type DepositInput = z.infer<typeof depositSchema>;
export type WithdrawInput = z.infer<typeof withdrawSchema>;
export type TransferInput = z.infer<typeof transferSchema>;
