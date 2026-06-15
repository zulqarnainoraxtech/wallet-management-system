// src/modules/wallet/wallet.routes.ts
// Wallet module route definitions.
// NOTE: The /transfer route is registered BEFORE /:id routes to prevent
// Express from matching "transfer" as a wallet ID parameter.

import { Router } from 'express';
import { walletController } from './wallet.controller';
import { validate } from '../../middlewares/validate.middleware';
import {
  createWalletSchema,
  updateWalletSchema,
  depositSchema,
  withdrawSchema,
  transferSchema,
} from './wallet.validation';

const router = Router();

// POST /wallets/transfer — must be before /:id to avoid route conflict
router.post('/transfer', validate(transferSchema), walletController.transfer);

// POST /wallets — Create a wallet
router.post('/', validate(createWalletSchema), walletController.createWallet);

// GET /wallets — List all wallets
router.get('/', walletController.getAllWallets);

// GET /wallets/:id — Get wallet by ID
router.get('/:id', walletController.getWalletById);

// PATCH /wallets/:id — Update wallet status
router.patch('/:id', validate(updateWalletSchema), walletController.updateWallet);

// DELETE /wallets/:id — Delete a wallet
router.delete('/:id', walletController.deleteWallet);

// POST /wallets/:walletId/deposit — Deposit funds
router.post(
  '/:walletId/deposit',
  validate(depositSchema),
  walletController.deposit
);

// POST /wallets/:walletId/withdraw — Withdraw funds
router.post(
  '/:walletId/withdraw',
  validate(withdrawSchema),
  walletController.withdraw
);

export default router;
