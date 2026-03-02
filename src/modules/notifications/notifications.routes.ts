import { Router } from 'express';
import { NotificationController } from './notifications.controller';
import { NotificationService } from './notifications.service';
import { NotificationRepository } from './notifications.repository';
import { supabaseClient } from '../../config/supabase';
import { authMiddleware } from '../../middleware/auth.middleware';

const notificationRepository = new NotificationRepository(supabaseClient);
const notificationService = new NotificationService(notificationRepository);
const notificationController = new NotificationController(notificationService);

const router = Router();

/**
 * GET /api/v1/notifications
 * Get my notifications
 */
router.get(
  '/',
  authMiddleware,
  notificationController.getMyNotifications
);

/**
 * POST /api/v1/notifications/mark-all-read
 * Mark all notifications as read
 */
router.post(
  '/mark-all-read',
  authMiddleware,
  notificationController.markAllAsRead
);

/**
 * PATCH /api/v1/notifications/:id/read
 * Mark notification as read
 */
router.patch(
  '/:id/read',
  authMiddleware,
  notificationController.markAsRead
);

export default router;
