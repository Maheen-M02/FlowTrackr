import { Response, NextFunction } from 'express';
import { NotificationService } from './notifications.service';
import { AuthenticatedRequest } from '../../types/api.types';
import { logger } from '../../utils/logger';

export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  getMyNotifications = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

      logger.info('Getting user notifications', { userId, limit });

      const notifications = await this.notificationService.getUserNotifications(userId, limit);

      res.status(200).json({
        success: true,
        data: notifications,
      });
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const notificationId = parseInt(id);

      logger.info('Marking notification as read', { notificationId });

      await this.notificationService.markAsRead(notificationId);

      res.status(200).json({
        success: true,
        message: 'Notification marked as read',
      });
    } catch (error) {
      next(error);
    }
  };

  markAllAsRead = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user!.userId;

      logger.info('Marking all notifications as read', { userId });

      await this.notificationService.markAllAsRead(userId);

      res.status(200).json({
        success: true,
        message: 'All notifications marked as read',
      });
    } catch (error) {
      next(error);
    }
  };
}
