import { supabaseClient } from '../../config/supabase';
import { AppError } from '../../utils/AppError';

export class AdminRepository {
  /**
   * Get dashboard metrics - Optimized with parallel queries
   */
  async getDashboardMetrics() {
    const client = supabaseClient.getClient();

    try {
      // Execute all queries in parallel for better performance
      const [
        usersResult,
        ordersResult,
        pendingOrdersResult,
        shipmentsResult,
        completedShipmentsResult,
        revenueResult,
        codResult
      ] = await Promise.all([
        // User counts by role
        client.from('app_users').select('role'),
        
        // Total orders count
        client.from('orders').select('*', { count: 'exact', head: true }),
        
        // Pending orders count
        client.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'PENDING'),
        
        // Active shipments count (PENDING + IN_TRANSIT)
        client.from('shipments').select('*', { count: 'exact', head: true }).in('status', ['PENDING', 'IN_TRANSIT']),
        
        // Completed shipments count
        client.from('shipments').select('*', { count: 'exact', head: true }).eq('status', 'COMPLETED'),
        
        // Revenue from completed orders
        client.from('orders').select('total_amount').eq('status', 'COMPLETED'),
        
        // COD collected
        client.from('payments').select('amount').eq('method', 'COD').eq('status', 'SUCCESS')
      ]);

      // Check for errors
      if (usersResult.error) throw new AppError(500, 'Failed to fetch user counts');
      if (ordersResult.error) throw new AppError(500, 'Failed to fetch order counts');
      if (pendingOrdersResult.error) throw new AppError(500, 'Failed to fetch pending orders');
      if (shipmentsResult.error) throw new AppError(500, 'Failed to fetch active shipments');
      if (completedShipmentsResult.error) throw new AppError(500, 'Failed to fetch completed shipments');
      if (revenueResult.error) throw new AppError(500, 'Failed to fetch revenue');
      if (codResult.error) throw new AppError(500, 'Failed to fetch COD data');

      // Process user counts
      const users = usersResult.data || [];
      const totalUsers = users.length;
      const totalBuyers = users.filter(u => u.role === 'BUYER').length;
      const totalSellers = users.filter(u => u.role === 'SELLER').length;
      const totalDrivers = users.filter(u => u.role === 'DRIVER').length;

      // Calculate revenue and COD totals
      const totalRevenue = (revenueResult.data || []).reduce((sum, order) => sum + (order.total_amount || 0), 0);
      const totalCOD = (codResult.data || []).reduce((sum, payment) => sum + (payment.amount || 0), 0);

      return {
        totalUsers,
        totalBuyers,
        totalSellers,
        totalDrivers,
        totalOrders: ordersResult.count || 0,
        activeShipments: shipmentsResult.count || 0,
        completedShipments: completedShipmentsResult.count || 0,
        pendingOrders: pendingOrdersResult.count || 0,
        totalRevenue,
        totalCOD,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(500, 'Failed to fetch dashboard metrics');
    }
  }

  /**
   * Get all users with pagination and filters
   */
  async getUsers(filters: {
    role?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const client = supabaseClient.getClient();
    const { role, search, page = 1, limit = 20 } = filters;

    let query = client
      .from('app_users')
      .select('user_id, name, role, created_at, is_active, last_login, suspended_at', { count: 'exact' });

    if (role) {
      query = query.eq('role', role);
    }

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new AppError(500, 'Failed to fetch users');

    return {
      users: data || [],
      total: count || 0,
      page,
      limit,
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    const client = supabaseClient.getClient();

    const { data, error } = await client
      .from('app_users')
      .select('user_id, name, role, is_active')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('getUserById error:', error);
      if (error.code === 'PGRST116') {
        return null; // User not found
      }
      throw new AppError(500, `Failed to fetch user: ${error.message}`);
    }

    return data;
  }

  /**
   * Suspend user
   */
  async suspendUser(userId: string, adminId: string, reason: string) {
    const client = supabaseClient.getClient();

    const { error } = await client
      .from('app_users')
      .update({
        is_active: false,
        suspended_at: new Date().toISOString(),
        suspended_by: adminId,
        suspension_reason: reason,
      })
      .eq('user_id', userId);

    if (error) throw new AppError(500, 'Failed to suspend user');
  }

  /**
   * Activate user
   */
  async activateUser(userId: string) {
    const client = supabaseClient.getClient();

    const { error } = await client
      .from('app_users')
      .update({
        is_active: true,
        suspended_at: null,
        suspended_by: null,
        suspension_reason: null,
      })
      .eq('user_id', userId);

    if (error) throw new AppError(500, 'Failed to activate user');
  }

  /**
   * Get all orders with pagination
   */
  async getAllOrders(page: number = 1, limit: number = 20) {
    const client = supabaseClient.getClient();

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await client
      .from('orders')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new AppError(500, 'Failed to fetch orders');

    return {
      orders: data || [],
      total: count || 0,
      page,
      limit,
    };
  }

  /**
   * Get all shipments with pagination
   */
  async getAllShipments(page: number = 1, limit: number = 20) {
    const client = supabaseClient.getClient();

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await client
      .from('shipments')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new AppError(500, 'Failed to fetch shipments');

    return {
      shipments: data || [],
      total: count || 0,
      page,
      limit,
    };
  }

  /**
   * Create audit log entry
   */
  async createAuditLog(log: {
    userId?: string;
    adminId: string;
    action: string;
    entityType?: string;
    entityId?: string;
    oldValue?: any;
    newValue?: any;
    ipAddress?: string;
    userAgent?: string;
    metadata?: any;
  }) {
    const client = supabaseClient.getClient();

    const { error } = await client.from('audit_logs').insert({
      user_id: log.userId || null,
      admin_id: log.adminId,
      action: log.action,
      entity_type: log.entityType || null,
      entity_id: log.entityId || null,
      old_value: log.oldValue || null,
      new_value: log.newValue || null,
      ip_address: log.ipAddress || null,
      user_agent: log.userAgent || null,
      metadata: log.metadata || null,
    });

    if (error) {
      console.error('Failed to create audit log:', error);
      // Don't throw error, just log it
    }
  }

  /**
   * Get audit logs with pagination
   */
  async getAuditLogs(filters: {
    action?: string;
    adminId?: string;
    page?: number;
    limit?: number;
  }) {
    const client = supabaseClient.getClient();
    const { action, adminId, page = 1, limit = 50 } = filters;

    let query = client
      .from('audit_logs')
      .select('*', { count: 'exact' });

    if (action) {
      query = query.eq('action', action);
    }

    if (adminId) {
      query = query.eq('admin_id', adminId);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new AppError(500, 'Failed to fetch audit logs');

    return {
      logs: data || [],
      total: count || 0,
      page,
      limit,
    };
  }
}
