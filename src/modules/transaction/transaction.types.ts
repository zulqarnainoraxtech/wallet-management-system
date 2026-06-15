// src/modules/transaction/transaction.types.ts
// TypeScript interfaces and types for the Transaction module.

import { TransactionType } from '@prisma/client';
import { Prisma } from '@prisma/client';

export interface TransactionResponse {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: Prisma.Decimal;
  description: string | null;
  createdAt: Date;
}
