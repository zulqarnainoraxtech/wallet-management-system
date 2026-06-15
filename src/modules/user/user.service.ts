// src/modules/user/user.service.ts
// User business logic layer.
// Contains ALL business logic — controllers must NOT contain business rules.
// The service is responsible for:
//   - Enforcing uniqueness constraints (application-level check before DB)
//   - Throwing domain-specific errors (NotFoundError, ConflictError)
//   - Orchestrating data access via Prisma

import { prisma } from '../../database/prisma';
import { NotFoundError, ConflictError } from '../../utils/errors';
import type { CreateUserInput, UpdateUserInput } from './user.validation';

export class UserService {
  /**
   * Creates a new user after ensuring the email is not already taken.
   */
  async createUser(data: CreateUserInput) {
    // Check for existing user with the same email before hitting the DB unique constraint.
    // This gives us a more descriptive error than Prisma's P2002.
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictError(`A user with email '${data.email}' already exists.`);
    }

    return prisma.user.create({ data });
  }

  /**
   * Returns all users ordered by creation date (newest first).
   */
  async getAllUsers() {
    return prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Returns a single user by ID or throws NotFoundError.
   */
  async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        // Include wallet summary count for richer response
        _count: { select: { wallets: true } },
      },
    });

    if (!user) {
      throw new NotFoundError(`User with ID '${id}' not found.`);
    }

    return user;
  }

  /**
   * Updates an existing user. Validates email uniqueness if email is being changed.
   */
  async updateUser(id: string, data: UpdateUserInput) {
    // Ensure the user exists
    await this.getUserById(id);

    // If email is being updated, check it's not already taken by another user
    if (data.email) {
      const emailOwner = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (emailOwner && emailOwner.id !== id) {
        throw new ConflictError(`A user with email '${data.email}' already exists.`);
      }
    }

    return prisma.user.update({
      where: { id },
      data,
    });
  }

  /**
   * Deletes a user by ID. Wallet/Transaction records are cascade-deleted via DB constraints.
   */
  async deleteUser(id: string) {
    // Ensure the user exists before attempting deletion
    await this.getUserById(id);

    return prisma.user.delete({ where: { id } });
  }
}

// Export a singleton instance to avoid re-instantiation per request
export const userService = new UserService();
