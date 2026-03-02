/**
 * Notification types for the system
 */
export enum NotificationType {
  TRIP_STARTED = 'TRIP_STARTED',
  DELIVERY_COMPLETED = 'DELIVERY_COMPLETED',
  ORDER_CONFIRMED = 'ORDER_CONFIRMED',
  ORDER_REJECTED = 'ORDER_REJECTED',
}

export interface Notification {
  notification_id?: number;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  created_at?: string;
}
