import { Response } from 'express';
import { AdminService } from './admin.service';
import { AuthenticatedRequest } from '../../types/api.types';
import { AppError } from '../../utils/AppError';

export class AdminController {
  private adminService: AdminService;

  constructor() {
    this.adminService = new AdminService();
  }

  /**
   * Get dashboard metrics
   * GET /api/v1/admin/dashboard
   */
  getDashboard = async (req: AuthenticatedRequest, res: Response) => {
    const metrics = await this.adminService.getDashboardMetrics();

    res.status(200).json({
      success: true,
      data: metrics,
    });
  };

  /**
   * Get all users with filters
   * GET /api/v1/admin/users?role=BUYER&search=john&page=1&limit=20
   */
  getUsers = async (req: AuthenticatedRequest, res: Response) => {
    const { role, search, page, limit } = req.query;

    const result = await this.adminService.getUsers({
      role: role as string,
      search: search as string,
      page: page ? parseInt(page as string) : 1,
      limit: limit ? parseInt(limit as string) : 20,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  /**
   * Suspend user
   * POST /api/v1/admin/users/:id/suspend
   */
  suspendUser = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = req.user!.id;

    if (!reason) {
      throw new AppError(400, 'Suspension reason is required');
    }

    await this.adminService.suspendUser(
      id,
      adminId,
      reason,
      req.ip,
      req.get('user-agent')
    );

    res.status(200).json({
      success: true,
      message: 'User suspended successfully',
    });
  };

  /**
   * Activate user
   * POST /api/v1/admin/users/:id/activate
   */
  activateUser = async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const adminId = req.user!.id;

    await this.adminService.activateUser(
      id,
      adminId,
      req.ip,
      req.get('user-agent')
    );

    res.status(200).json({
      success: true,
      message: 'User activated successfully',
    });
  };

  /**
   * Impersonate user
   * POST /api/v1/admin/impersonate/:userId
   */
  impersonateUser = async (req: AuthenticatedRequest, res: Response) => {
    const { userId } = req.params;
    const adminId = req.user!.id;

    const result = await this.adminService.impersonateUser(
      userId,
      adminId,
      req.ip,
      req.get('user-agent')
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  /**
   * Exit impersonation
   * POST /api/v1/admin/exit-impersonation
   */
  exitImpersonation = async (req: AuthenticatedRequest, res: Response) => {
    const adminId = req.user!.id;
    const { userId } = req.body;

    await this.adminService.exitImpersonation(
      userId,
      adminId,
      req.ip,
      req.get('user-agent')
    );

    res.status(200).json({
      success: true,
      message: 'Impersonation ended successfully',
    });
  };

  /**
   * Get all orders
   * GET /api/v1/admin/orders?page=1&limit=20
   */
  getAllOrders = async (req: AuthenticatedRequest, res: Response) => {
    const { page, limit } = req.query;

    const result = await this.adminService.getAllOrders(
      page ? parseInt(page as string) : 1,
      limit ? parseInt(limit as string) : 20
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  /**
   * Get all shipments
   * GET /api/v1/admin/shipments?page=1&limit=20
   */
  getAllShipments = async (req: AuthenticatedRequest, res: Response) => {
    const { page, limit } = req.query;

    const result = await this.adminService.getAllShipments(
      page ? parseInt(page as string) : 1,
      limit ? parseInt(limit as string) : 20
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  /**
   * Get audit logs
   * GET /api/v1/admin/logs?action=USER_SUSPENDED&page=1&limit=50
   */
  getAuditLogs = async (req: AuthenticatedRequest, res: Response) => {
    const { action, adminId, page, limit } = req.query;

    const result = await this.adminService.getAuditLogs({
      action: action as string,
      adminId: adminId as string,
      page: page ? parseInt(page as string) : 1,
      limit: limit ? parseInt(limit as string) : 50,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
