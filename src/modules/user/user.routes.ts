// src/modules/user/user.routes.ts
// User module route definitions.
// Validation middleware runs before the controller handler to reject
// malformed requests at the HTTP boundary before reaching business logic.

import { Router } from 'express';
import { userController } from './user.controller';
import { validate } from '../../middlewares/validate.middleware';
import { createUserSchema, updateUserSchema } from './user.validation';

const router = Router();

// POST /users — Create a new user
router.post('/', validate(createUserSchema), userController.createUser);

// GET /users — List all users
router.get('/', userController.getAllUsers);

// GET /users/:id — Get user by ID
router.get('/:id', userController.getUserById);

// PATCH /users/:id — Partially update a user
router.patch('/:id', validate(updateUserSchema), userController.updateUser);

// DELETE /users/:id — Delete a user (cascades to wallets and transactions)
router.delete('/:id', userController.deleteUser);

export default router;
