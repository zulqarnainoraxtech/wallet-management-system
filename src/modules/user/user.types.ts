// src/modules/user/user.types.ts
// TypeScript interfaces and types for the User module.
// These types are shared between the controller, service, and validation layers.

export interface CreateUserDTO {
  name: string;
  email: string;
}

export interface UpdateUserDTO {
  name?: string;
  email?: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}
