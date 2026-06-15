// src/modules/wallet/wallet.controller.ts
// Wallet HTTP controller.
// Thin layer — parses request params/body and delegates entirely to wallet.service.ts.

import { Request, Response, NextFunction } from 'express';
import { walletService } from './wallet.service';
import { sendSuccess } from '../../utils/response';
import type {
  CreateWalletInput,
  UpdateWalletInput,
  DepositInput,
  WithdrawInput,
  TransferInput,
} from './wallet.validation';

export class WalletController {
  /** POST /wallets */
  createWallet = async (
    req: Request<Record<string, never>, unknown, CreateWalletInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const wallet = await walletService.createWallet(req.body);
      sendSuccess(res, wallet, 'Wallet created successfully.', 201);
    } catch (error) {
      next(error);
    }
  };

  /** GET /wallets */
  getAllWallets = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const wallets = await walletService.getAllWallets();
      sendSuccess(res, wallets, 'Wallets retrieved successfully.');
    } catch (error) {
      next(error);
    }
  };

  /** GET /wallets/:id */
  getWalletById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const wallet = await walletService.getWalletById(req.params.id);
      sendSuccess(res, wallet, 'Wallet retrieved successfully.');
    } catch (error) {
      next(error);
    }
  };

  /** PATCH /wallets/:id */
  updateWallet = async (
    req: Request<{ id: string }, unknown, UpdateWalletInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const wallet = await walletService.updateWallet(req.params.id, req.body);
      sendSuccess(res, wallet, 'Wallet updated successfully.');
    } catch (error) {
      next(error);
    }
  };

  /** DELETE /wallets/:id */
  deleteWallet = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await walletService.deleteWallet(req.params.id);
      sendSuccess(res, null, 'Wallet deleted successfully.');
    } catch (error) {
      next(error);
    }
  };

  /** POST /wallets/:walletId/deposit */
  deposit = async (
    req: Request<{ walletId: string }, unknown, DepositInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await walletService.deposit(req.params.walletId, req.body);
      sendSuccess(res, result, 'Deposit successful.', 200);
    } catch (error) {
      next(error);
    }
  };

  /** POST /wallets/:walletId/withdraw */
  withdraw = async (
    req: Request<{ walletId: string }, unknown, WithdrawInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await walletService.withdraw(req.params.walletId, req.body);
      sendSuccess(res, result, 'Withdrawal successful.', 200);
    } catch (error) {
      next(error);
    }
  };

  /** POST /wallets/transfer */
  transfer = async (
    req: Request<Record<string, never>, unknown, TransferInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await walletService.transfer(req.body);
      sendSuccess(res, result, 'Transfer successful.', 200);
    } catch (error) {
      next(error);
    }
  };
}

export const walletController = new WalletController();
