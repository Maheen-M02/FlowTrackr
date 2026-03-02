import { NotificationRepository } from './notifications.repository';
import { Notification, NotificationType } from '../../types/notification.types';
import { logger } from '../../utils/logger';

export class NotificationService {
  constructor(private notificationRepository: NotificationRepository) {}

  async sendNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, any>
  ): Promise<Notification> {
    try {
      logger.info('Sending notification', { userId, type, title });

      const notification = await this.notificationRepository.createNotification({
        user_id: userId,
        type,
        title,
        message,
        data,
        read: false,
      });

      logger.info('Notification sent successfully', { notificationId: notification.notification_id });

      return notification;
    } catch (error) {
      logger.error('Error sending notification', {
        userId,
        type,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async getUserNotifications(userId: string, limit?: number): Promise<Notification[]> {
    try {
      return await this.notificationRepository.getUserNotifications(userId, limit);
    } catch (error) {
      logger.error('Error getting user notifications', {
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async markAsRead(notificationId: number): Promise<void> {
    try {
      await this.notificationRepository.markAsRead(notificationId);
    } catch (error) {
      logger.error('Error marking notification as read', {
        notificationId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async markAllAsRead(userId: string): Promise<void> {
    try {
      await this.notificationRepository.markAllAsRead(userId);
    } catch (error) {
      logger.error('Error marking all notifications as read', {
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
