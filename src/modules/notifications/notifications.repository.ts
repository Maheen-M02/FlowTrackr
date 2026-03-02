import { BaseRepository } from '../../repositories/base.repository';
import { ISupabaseClient } from '../../config/supabase';
import { Notification } from '../../types/notification.types';
import { logger } from '../../utils/logger';

export class NotificationRepository extends BaseRepository<Notification> {
  constructor(client: ISupabaseClient) {
    super(client, 'notifications');
  }

  async createNotification(notification: Omit<Notification, 'notification_id' | 'created_at'>): Promise<Notification> {
    try {
      const { data, error } = await this.client.getClient()
        .from('notifications')
        .insert(notification)
        .select()
        .single();

      if (error) {
        logger.error('Error creating notification', { error });
        throw error;
      }

      return data as Notification;
    } catch (error) {
      logger.error('Error creating notification', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async getUserNotifications(userId: string, limit: number = 50): Promise<Notification[]> {
    try {
      const { data, error } = await this.client.getClient()
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        logger.error('Error getting user notifications', { error, userId });
        throw error;
      }

      return data as Notification[];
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
      const { error } = await this.client.getClient()
        .from('notifications')
        .update({ read: true })
        .eq('notification_id', notificationId);

      if (error) {
        logger.error('Error marking notification as read', { error, notificationId });
        throw error;
      }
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
      const { error } = await this.client.getClient()
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false);

      if (error) {
        logger.error('Error marking all notifications as read', { error, userId });
        throw error;
      }
    } catch (error) {
      logger.error('Error marking all notifications as read', {
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
