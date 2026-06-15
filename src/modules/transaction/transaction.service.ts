// src/modules/transaction/transaction.service.ts
// Transaction query/retrieval business logic.
// Supports paginated queries both globally and scoped to a specific wallet.

import { prisma } from '../../database/prisma';
import { NotFoundError } from '../../utils/errors';
import { parsePagination } from '../../utils/pagination';

export class TransactionService {
  /**
   * Fetches all transactions across all wallets with pagination.
   * Ordered by createdAt descending (newest first).
   */
  async getAllTransactions(query: { page?: unknown; limit?: unknown }) {
    const { page, limit, skip, take } = parsePagination(query);

    const [transactions, total] = await prisma.$transaction([
      prisma.transaction.findMany({
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          // Include wallet info so the caller knows which wallet each tx belongs to
          wallet: {
            select: {
              walletNumber: true,
              userId: true,
            },
          },
        },
      }),
      prisma.transaction.count(),
    ]);

    return { transactions, total, page, limit };
  }

  /**
   * Fetches all transactions for a specific wallet with pagination.
   * Validates that the wallet exists before querying transactions.
   */
  async getTransactionsByWallet(
    walletId: string,
    query: { page?: unknown; limit?: unknown }
  ) {
    // Verify wallet exists
    const wallet = await prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) {
      throw new NotFoundError(`Wallet with ID '${walletId}' not found.`);
    }

    const { page, limit, skip, take } = parsePagination(query);

    const [transactions, total] = await prisma.$transaction([
      prisma.transaction.findMany({
        where: { walletId },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.transaction.count({ where: { walletId } }),
    ]);

    return { transactions, total, page, limit, wallet };
  }
}

export const transactionService = new TransactionService();
