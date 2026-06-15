// src/modules/wallet/wallet.types.ts
// TypeScript interfaces and types for the Wallet module.

import { WalletStatus } from '@prisma/client';
import { Prisma } from '@prisma/client';

export interface CreateWalletDTO {
  userId: string;
  walletNumber?: string; // Optional — auto-generated if not provided
}

export interface UpdateWalletDTO {
  status?: WalletStatus;
}

export interface DepositDTO {
  amount: number;
  description?: string;
}

export interface WithdrawDTO {
  amount: number;
  description?: string;
}

export interface TransferDTO {
  fromWalletId: string;
  toWalletId: string;
  amount: number;
  description?: string;
}

export interface WalletResponse {
  id: string;
  walletNumber: string;
  userId: string;
  balance: Prisma.Decimal;
  status: WalletStatus;
  createdAt: Date;
  updatedAt: Date;
}
