import { AdminRepository } from './admin.repository';
import { AppError } from '../../utils/AppError';
import jwt from 'jsonwebtoken';
import { config } from '../../config/env';

export class AdminService {
  private adminRepository: AdminRepository;
  private dashboardCache: { data: any; timestamp: number } | null = null;
  private readonly CACHE_TTL = 30000; // 30 seconds cache

  constructor() {
    this.adminRepository = new AdminRepository();
  }

  /**
   * Get dashboard metrics with caching
   */
  async getDashboardMetrics() {
    const now = Date.now();
    
    // Return cached data if still valid
    if (this.dashboardCache && (now - this.dashboardCache.timestamp) < this.CACHE_TTL) {
      return this.dashboardCache.data;
    }

    // Fetch fresh data
    const data = await this.adminRepository.getDashboardMetrics();
    
    // Update cache
    this.dashboardCache = {
      data,
      timestamp: now,
    };

    return data;
  }

  /**
   * Get all users with filters
   */
  async getUsers(filters: {
    role?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    return await this.adminRepository.getUsers(filters);
  }

  /**
   * Suspend user
   */
  async suspendUser(userId: string, adminId: string, reason: string, ipAddress?: string, userAgent?: string) {
    // Prevent admin from suspending themselves
    if (userId === adminId) {
      throw new AppError(400, 'Cannot suspend your own account');
    }

    await this.adminRepository.suspendUser(userId, adminId, reason);

    // Create audit log
    await this.adminRepository.createAuditLog({
      userId,
      adminId,
      action: 'USER_SUSPENDED',
      entityType: 'USER',
      entityId: userId,
      newValue: { reason, suspended_at: new Date().toISOString() },
      ipAddress,
      userAgent,
    });
  }

  /**
   * Activate user
   */
  async activateUser(userId: string, adminId: string, ipAddress?: string, userAgent?: string) {
    await this.adminRepository.activateUser(userId);

    // Create audit log
    await this.adminRepository.createAuditLog({
      userId,
      adminId,
      action: 'USER_ACTIVATED',
      entityType: 'USER',
      entityId: userId,
      newValue: { is_active: true, activated_at: new Date().toISOString() },
      ipAddress,
      userAgent,
    });
  }

  /**
   * Generate impersonation token
   */
  async impersonateUser(userId: string, adminId: string, ipAddress?: string, userAgent?: string) {
    // Prevent admin from impersonating themselves
    if (userId === adminId) {
      throw new AppError(400, 'Cannot impersonate your own account');
    }

    // Get user details
    const user = await this.adminRepository.getUserById(userId);

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    // Prevent impersonating other admins
    if (user.role === 'ADMIN') {
      throw new AppError(403, 'Cannot impersonate other admin users');
    }

    // Generate scoped JWT token (expires in 1 hour)
    const impersonationToken = jwt.sign(
      {
        userId: user.user_id,
        role: user.role,
        impersonatedBy: adminId,
        isImpersonation: true,
      },
      config.jwt.secret,
      { expiresIn: '1h' }
    );

    // Create audit log
    await this.adminRepository.createAuditLog({
      userId,
      adminId,
      action: 'IMPERSONATION_START',
      entityType: 'USER',
      entityId: userId,
      metadata: {
        impersonated_user: user.name,
        impersonated_role: user.role,
      },
      ipAddress,
      userAgent,
    });

    return {
      token: impersonationToken,
      user: {
        id: user.user_id,
        name: user.name,
        role: user.role,
      },
      expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour
    };
  }

  /**
   * Exit impersonation
   */
  async exitImpersonation(userId: string, adminId: string, ipAddress?: string, userAgent?: string) {
    // Create audit log
    await this.adminRepository.createAuditLog({
      userId,
      adminId,
      action: 'IMPERSONATION_END',
      entityType: 'USER',
      entityId: userId,
      ipAddress,
      userAgent,
    });
  }

  /**
   * Get all orders
   */
  async getAllOrders(page: number = 1, limit: number = 20) {
    return await this.adminRepository.getAllOrders(page, limit);
  }

  /**
   * Get all shipments
   */
  async getAllShipments(page: number = 1, limit: number = 20) {
    return await this.adminRepository.getAllShipments(page, limit);
  }

  /**
   * Get audit logs
   */
  async getAuditLogs(filters: {
    action?: string;
    adminId?: string;
    page?: number;
    limit?: number;
  }) {
    return await this.adminRepository.getAuditLogs(filters);
  }
}
