import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

export interface Notification {
  notification_id: number;
  user_id: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  read: boolean;
  created_at: string;
}

class NotificationsService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  }

  async getMyNotifications(limit?: number) {
    const params = limit ? { limit } : {};
    return axios.get<{ success: boolean; data: Notification[] }>(
      `${API_BASE}/notifications`,
      { 
        headers: this.getAuthHeader(),
        params
      }
    );
  }

  async markAsRead(notificationId: number) {
    return axios.patch<{ success: boolean }>(
      `${API_BASE}/notifications/${notificationId}/read`,
      {},
      { headers: this.getAuthHeader() }
    );
  }

  async markAllAsRead() {
    return axios.post<{ success: boolean }>(
      `${API_BASE}/notifications/mark-all-read`,
      {},
      { headers: this.getAuthHeader() }
    );
  }
}

export const notificationsService = new NotificationsService();
