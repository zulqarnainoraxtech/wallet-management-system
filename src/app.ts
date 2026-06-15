// src/app.ts
// Express application factory.
// Separating app creation from server startup (server.ts) enables:
//   - Unit testing the app without starting a real HTTP server
//   - Clean shutdown / restart logic in server.ts

import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

// Route modules
import userRoutes from './modules/user/user.routes';
import walletRoutes from './modules/wallet/wallet.routes';
import transactionRoutes from './modules/transaction/transaction.routes';

// The wallet route handles wallet-scoped transaction history internally
import { transactionController } from './modules/transaction/transaction.controller';

// Middleware
import { errorMiddleware } from './middlewares/error.middleware';
import { notFoundMiddleware } from './middlewares/notFound.middleware';

import { env } from './config/env';

export const createApp = (): Application => {
  const app = express();

  // ── Security & Logging Middleware ──────────────────────────────────────────
  // helmet sets security-related HTTP headers
  app.use(helmet());

  // cors allows cross-origin requests (configure origins in production)
  app.use(cors());

  // morgan logs HTTP requests for debugging
  if (env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  // ── Body Parsing ───────────────────────────────────────────────────────────
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ── Health Check ───────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({
      success: true,
      message: 'Wallet Management System is running.',
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
    });
  });

  // ── API Routes ─────────────────────────────────────────────────────────────
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/wallets', walletRoutes);
  app.use('/api/v1/transactions', transactionRoutes);

  // Wallet-scoped transaction history — mounted under wallets router
  // GET /api/v1/wallets/:walletId/transactions
  app.get(
    '/api/v1/wallets/:walletId/transactions',
    transactionController.getTransactionsByWallet
  );

  // ── 404 Handler ─────────────────────────────────────────────────────────────
  // Must be after all valid routes
  app.use(notFoundMiddleware);

  // ── Global Error Handler ───────────────────────────────────────────────────
  // Must be the very last middleware (Express identifies it by 4 parameters)
  app.use(errorMiddleware);

  return app;
};
