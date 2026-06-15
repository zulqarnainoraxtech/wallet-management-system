// src/modules/user/user.controller.ts
// User HTTP controller.
// Responsibilities: parse request → delegate to service → send response.
// NO business logic here — all rules live in user.service.ts.
// All async handlers are wrapped to forward errors to the global error handler.

import { Request, Response, NextFunction } from 'express';
import { userService } from './user.service';
import { sendSuccess } from '../../utils/response';
import type { CreateUserInput, UpdateUserInput } from './user.validation';

export class UserController {
  /**
   * POST /users
   */
  createUser = async (
    req: Request<Record<string, never>, unknown, CreateUserInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await userService.createUser(req.body);
      sendSuccess(res, user, 'User created successfully.', 201);
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /users
   */
  getAllUsers = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const users = await userService.getAllUsers();
      sendSuccess(res, users, 'Users retrieved successfully.');
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /users/:id
   */
  getUserById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await userService.getUserById(req.params.id);
      sendSuccess(res, user, 'User retrieved successfully.');
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /users/:id
   */
  updateUser = async (
    req: Request<{ id: string }, unknown, UpdateUserInput>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await userService.updateUser(req.params.id, req.body);
      sendSuccess(res, user, 'User updated successfully.');
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /users/:id
   */
  deleteUser = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await userService.deleteUser(req.params.id);
      sendSuccess(res, null, 'User deleted successfully.');
    } catch (error) {
      next(error);
    }
  };
}

export const userController = new UserController();
