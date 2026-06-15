// src/modules/transaction/transaction.routes.ts
// Transaction module route definitions.

import { Router } from 'express';
import { transactionController } from './transaction.controller';

const router = Router();

// GET /transactions?page=1&limit=10 — All transactions (paginated)
router.get('/', transactionController.getAllTransactions);

export default router;
