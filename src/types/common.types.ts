/**
 * Common types and interfaces used across the application
 */

/**
 * Standard API response format
 */
export interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * User roles in the system
 */
export enum UserRole {
  BUYER = 'BUYER',
  SELLER = 'SELLER',
  DRIVER = 'DRIVER',
  ADMIN = 'ADMIN',
}

/**
 * Authenticated user information attached to requests
 */
export interface AuthenticatedUser {
  userId: string;
  role: UserRole;
  email: string;
  isImpersonation?: boolean;
  impersonatedBy?: string;
}

/**
 * Express Request with authenticated user
 */
import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}
