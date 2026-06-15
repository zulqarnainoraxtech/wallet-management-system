// src/modules/wallet/wallet.service.ts
// Wallet business logic layer.
//
// KEY DESIGN DECISIONS:
//   1. Monetary arithmetic uses Prisma.Decimal to avoid IEEE 754 issues.
//   2. The transfer() method uses prisma.$transaction([...]) to guarantee
//      atomicity — either ALL operations succeed or ALL are rolled back.
//   3. Wallet balance is never allowed to go negative (checked before DB update).
//   4. Wallet numbers are auto-generated if not provided by the client.

import { prisma } from '../../database/prisma';
import { Prisma } from '@prisma/client';
import { NotFoundError, BadRequestError } from '../../utils/errors';
import type {
  CreateWalletInput,
  UpdateWalletInput,
  DepositInput,
  WithdrawInput,
  TransferInput,
} from './wallet.validation';

export class WalletService {
  /**
   * Generates a unique wallet number in the format WLT-XXXXXXXX.
   */
  private generateWalletNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `WLT-${timestamp}${random}`;
  }

  /**
   * Finds a wallet by ID or throws NotFoundError.
   * Reusable across all wallet operations.
   */
  private async findWalletOrFail(walletId: string) {
    const wallet = await prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) {
      throw new NotFoundError(`Wallet with ID '${walletId}' not found.`);
    }
    return wallet;
  }

  /**
   * Creates a new wallet for an existing user.
   * Auto-generates walletNumber if not provided.
   */
  async createWallet(data: CreateWalletInput) {
    // Verify the user exists before creating a wallet for them
    const user = await prisma.user.findUnique({ where: { id: data.userId } });
    if (!user) {
      throw new NotFoundError(`User with ID '${data.userId}' not found.`);
    }

    const walletNumber = data.walletNumber ?? this.generateWalletNumber();

    return prisma.wallet.create({
      data: {
        userId: data.userId,
        walletNumber,
        balance: new Prisma.Decimal(0),
      },
      include: { user: true },
    });
  }

  /**
   * Returns all wallets with their associated user.
   */
  async getAllWallets() {
    return prisma.wallet.findMany({
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Returns a single wallet by ID with user info.
   */
  async getWalletById(id: string) {
    const wallet = await prisma.wallet.findUnique({
      where: { id },
      include: {
        user: true,
        _count: { select: { transactions: true } },
      },
    });

    if (!wallet) {
      throw new NotFoundError(`Wallet with ID '${id}' not found.`);
    }

    return wallet;
  }

  /**
   * Updates wallet status (ACTIVE / INACTIVE).
   */
  async updateWallet(id: string, data: UpdateWalletInput) {
    await this.findWalletOrFail(id);

    return prisma.wallet.update({
      where: { id },
      data,
      include: { user: true },
    });
  }

  /**
   * Deletes a wallet. Transactions are cascade-deleted.
   */
  async deleteWallet(id: string) {
    await this.findWalletOrFail(id);
    return prisma.wallet.delete({ where: { id } });
  }

  /**
   * Deposits an amount into a wallet.
   * Rules:
   *   - Wallet must exist and be ACTIVE
   *   - Amount must be > 0 (enforced by Zod)
   *   - Creates a DEPOSIT transaction record
   */
  async deposit(walletId: string, data: DepositInput) {
    const wallet = await this.findWalletOrFail(walletId);

    if (wallet.status === 'INACTIVE') {
      throw new BadRequestError('Cannot deposit into an inactive wallet.');
    }

    const depositAmount = new Prisma.Decimal(data.amount);

    // Use a transaction to atomically update balance and create transaction record
    const [updatedWallet, transaction] = await prisma.$transaction([
      prisma.wallet.update({
        where: { id: walletId },
        data: {
          // Prisma handles Decimal arithmetic correctly via .add()
          balance: wallet.balance.add(depositAmount),
        },
      }),
      prisma.transaction.create({
        data: {
          walletId,
          type: 'DEPOSIT',
          amount: depositAmount,
          description: data.description ?? 'Deposit',
        },
      }),
    ]);

    return { wallet: updatedWallet, transaction };
  }

  /**
   * Withdraws an amount from a wallet.
   * Rules:
   *   - Wallet must exist and be ACTIVE
   *   - Sufficient balance required
   *   - Creates a WITHDRAW transaction record
   */
  async withdraw(walletId: string, data: WithdrawInput) {
    const wallet = await this.findWalletOrFail(walletId);

    if (wallet.status === 'INACTIVE') {
      throw new BadRequestError('Cannot withdraw from an inactive wallet.');
    }

    const withdrawAmount = new Prisma.Decimal(data.amount);

    // Check sufficient balance (Decimal comparison)
    if (wallet.balance.lessThan(withdrawAmount)) {
      throw new BadRequestError(
        `Insufficient balance. Available: ${wallet.balance.toFixed(2)}, Requested: ${withdrawAmount.toFixed(2)}.`
      );
    }

    const [updatedWallet, transaction] = await prisma.$transaction([
      prisma.wallet.update({
        where: { id: walletId },
        data: { balance: wallet.balance.sub(withdrawAmount) },
      }),
      prisma.transaction.create({
        data: {
          walletId,
          type: 'WITHDRAW',
          amount: withdrawAmount,
          description: data.description ?? 'Withdrawal',
        },
      }),
    ]);

    return { wallet: updatedWallet, transaction };
  }

  /**
   * Transfers an amount between two wallets atomically.
   *
   * ATOMICITY GUARANTEE: All 4 operations below run inside a single
   * prisma.$transaction(). If any step fails (e.g., DB error), ALL
   * changes are rolled back automatically:
   *   1. Deduct from sender's balance
   *   2. Add to receiver's balance
   *   3. Create TRANSFER_OUT record for sender
   *   4. Create TRANSFER_IN record for receiver
   */
  async transfer(data: TransferInput) {
    // Validate both wallets exist before opening a transaction
    const [senderWallet, receiverWallet] = await Promise.all([
      this.findWalletOrFail(data.fromWalletId),
      this.findWalletOrFail(data.toWalletId),
    ]);

    if (senderWallet.status === 'INACTIVE') {
      throw new BadRequestError('Sender wallet is inactive.');
    }

    if (receiverWallet.status === 'INACTIVE') {
      throw new BadRequestError('Receiver wallet is inactive.');
    }

    const transferAmount = new Prisma.Decimal(data.amount);

    // Check sender has sufficient funds
    if (senderWallet.balance.lessThan(transferAmount)) {
      throw new BadRequestError(
        `Insufficient balance in sender wallet. Available: ${senderWallet.balance.toFixed(2)}, Requested: ${transferAmount.toFixed(2)}.`
      );
    }

    const description = data.description ?? 'Transfer';

    // ─── Atomic Transaction Block ───────────────────────────────────────────
    // All four operations are committed together or rolled back as a unit.
    const [updatedSender, updatedReceiver, transferOutTx, transferInTx] =
      await prisma.$transaction([
        // 1. Deduct from sender
        prisma.wallet.update({
          where: { id: data.fromWalletId },
          data: { balance: senderWallet.balance.sub(transferAmount) },
        }),
        // 2. Add to receiver
        prisma.wallet.update({
          where: { id: data.toWalletId },
          data: { balance: receiverWallet.balance.add(transferAmount) },
        }),
        // 3. Record outgoing transaction for sender
        prisma.transaction.create({
          data: {
            walletId: data.fromWalletId,
            type: 'TRANSFER_OUT',
            amount: transferAmount,
            description: `${description} to wallet ${receiverWallet.walletNumber}`,
          },
        }),
        // 4. Record incoming transaction for receiver
        prisma.transaction.create({
          data: {
            walletId: data.toWalletId,
            type: 'TRANSFER_IN',
            amount: transferAmount,
            description: `${description} from wallet ${senderWallet.walletNumber}`,
          },
        }),
      ]);

    return {
      senderWallet: updatedSender,
      receiverWallet: updatedReceiver,
      senderTransaction: transferOutTx,
      receiverTransaction: transferInTx,
    };
  }
}

export const walletService = new WalletService();
