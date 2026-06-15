// src/modules/transaction/transaction.controller.ts
// Transaction HTTP controller.

import { Request, Response, NextFunction } from 'express';
import { transactionService } from './transaction.service';
import { sendPaginated } from '../../utils/response';

export class TransactionController {
  /**
   * GET /transactions?page=1&limit=10
   */
  getAllTransactions = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { transactions, total, page, limit } =
        await transactionService.getAllTransactions(req.query);

      sendPaginated(
        res,
        transactions,
        total,
        page,
        limit,
        'Transactions retrieved successfully.'
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /wallets/:walletId/transactions?page=1&limit=10
   */
  getTransactionsByWallet = async (
    req: Request<{ walletId: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { transactions, total, page, limit } =
        await transactionService.getTransactionsByWallet(
          req.params.walletId,
          req.query
        );

      sendPaginated(
        res,
        transactions,
        total,
        page,
        limit,
        'Wallet transactions retrieved successfully.'
      );
    } catch (error) {
      next(error);
    }
  };
}

export const transactionController = new TransactionController();
