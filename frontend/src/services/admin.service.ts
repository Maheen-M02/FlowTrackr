import api from './api';

export interface DashboardMetrics {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  totalDrivers: number;
  totalOrders: number;
  activeShipments: number;
  completedShipments: number;
  pendingOrders: number;
  totalRevenue: number;
  totalCOD: number;
}

export interface AdminUser {
  user_id: string;
  name: string;
  role: string;
  is_active: boolean;
  last_login: string | null;
  suspended_at: string | null;
  suspended_by: string | null;
  suspension_reason: string | null;
  created_at: string;
}

export interface AdminOrder {
  order_id: number;
  buyer_name: string;
  seller_name: string;
  total_amount: number;
  status: string;
  created_at: string;
}

export interface AdminShipment {
  shipment_id: number;
  order_id: number;
  driver_name: string | null;
  status: string;
  pickup_location: string;
  delivery_location: string;
  created_at: string;
}

export interface AuditLog {
  log_id: number;
  user_id: string;
  admin_id: string;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  target_user_id: string | null;
  details: any;
  old_value: any;
  new_value: any;
  ip_address: string | null;
  user_agent: string | null;
  metadata: any;
  created_at: string;
}

export const adminService = {
  async getDashboard(): Promise<DashboardMetrics> {
    const response = await api.get('/admin/dashboard');
    return response.data.data;
  },

  async getUsers(params?: {
    role?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ users: AdminUser[]; total: number; page: number; limit: number }> {
    const response = await api.get('/admin/users', { params });
    return response.data.data;
  },

  async suspendUser(userId: string, reason: string): Promise<void> {
    await api.post(`/admin/users/${userId}/suspend`, { reason });
  },

  async activateUser(userId: string): Promise<void> {
    await api.post(`/admin/users/${userId}/activate`);
  },

  async impersonateUser(userId: string): Promise<{ token: string; user: any; expiresAt: string }> {
    const response = await api.post(`/admin/impersonate/${userId}`);
    return response.data.data;
  },

  async exitImpersonation(userId: string): Promise<void> {
    await api.post('/admin/exit-impersonation', { userId });
  },

  async getOrders(params?: { status?: string; page?: number; limit?: number }): Promise<{ orders: AdminOrder[]; total: number }> {
    const response = await api.get('/admin/orders', { params });
    return response.data.data;
  },

  async getShipments(params?: { status?: string; page?: number; limit?: number }): Promise<{ shipments: AdminShipment[]; total: number }> {
    const response = await api.get('/admin/shipments', { params });
    return response.data.data;
  },

  async getAuditLogs(params?: {
    action?: string;
    adminId?: string;
    page?: number;
    limit?: number;
  }): Promise<{ logs: AuditLog[]; total: number }> {
    const response = await api.get('/admin/logs', { params });
    return response.data.data;
  },
};
