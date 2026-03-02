import { Request, Response, NextFunction } from 'express';
import { supabaseClient } from '../config/supabase';
import { UserRole } from '../types/common.types';
import { logger } from '../utils/logger';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';

/**
 * Authentication middleware that verifies JWT tokens and attaches user info to request
 * Supports both Supabase tokens and impersonation tokens
 */
export async function authMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Missing or invalid Authorization header',
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Try to decode as impersonation token first
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as any;
      
      // Check if this is an impersonation token
      if (decoded.isImpersonation === true) {
        // Query app_users table to get user info
        const { data: appUser, error } = await supabaseClient
          .getClient()
          .from('app_users')
          .select('user_id, role, is_active, suspended_at')
          .eq('user_id', decoded.userId)
          .single();

        if (error || !appUser) {
          logger.error('Failed to fetch impersonated user', { userId: decoded.userId, error });
          res.status(401).json({
            success: false,
            error: 'Impersonated user not found',
          });
          return;
        }

        // Check if user is suspended
        if (appUser.is_active === false || appUser.suspended_at) {
          res.status(403).json({
            success: false,
            error: 'Impersonated account has been suspended',
          });
          return;
        }

        // Attach user object to request with impersonation info
        req.user = {
          userId: appUser.user_id,
          role: appUser.role as UserRole,
          email: '', // Impersonation tokens don't have email
          isImpersonation: true,
          impersonatedBy: decoded.impersonatedBy,
        };

        logger.info('Impersonation token validated', {
          userId: appUser.user_id,
          role: appUser.role,
          impersonatedBy: decoded.impersonatedBy,
        });

        next();
        return;
      }
    } catch (jwtError) {
      // Not an impersonation token or invalid, try Supabase token
    }

    // Verify token with Supabase Auth
    const user = await supabaseClient.verifyToken(token);
    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Invalid or expired token',
      });
      return;
    }

    // Query app_users table to get user role and status
    const { data: appUser, error } = await supabaseClient
      .getClient()
      .from('app_users')
      .select('user_id, role, is_active, suspended_at')
      .eq('user_id', user.id)
      .single();

    if (error || !appUser) {
      logger.error('Failed to fetch user role', { userId: user.id, error });
      res.status(401).json({
        success: false,
        error: 'User not found in system',
      });
      return;
    }

    // Check if user is suspended
    if (appUser.is_active === false || appUser.suspended_at) {
      res.status(403).json({
        success: false,
        error: 'Account has been suspended. Please contact support.',
      });
      return;
    }

    // Update last_login timestamp (fire and forget)
    supabaseClient
      .getClient()
      .from('app_users')
      .update({ last_login: new Date().toISOString() })
      .eq('user_id', user.id)
      .then(() => {})
      .catch((err) => logger.warn('Failed to update last_login', { userId: user.id, error: err }));

    // Attach user object to request
    req.user = {
      userId: appUser.user_id,
      role: appUser.role as UserRole,
      email: user.email || '',
    };

    next();
  } catch (error) {
    logger.error('Authentication error', { error });
    res.status(401).json({
      success: false,
      error: 'Authentication failed',
    });
  }
}

// Export as both named and default
export const authenticate = authMiddleware;
