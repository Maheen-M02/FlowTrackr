import { Router } from 'express';
import { AdminController } from './admin.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/requireAdmin.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();
const adminController = new AdminController();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// Dashboard metrics
router.get('/dashboard', asyncHandler(adminController.getDashboard));

// User management
router.get('/users', asyncHandler(adminController.getUsers));
router.post('/users/:id/suspend', asyncHandler(adminController.suspendUser));
router.post('/users/:id/activate', asyncHandler(adminController.activateUser));

// Impersonation
router.post('/impersonate/:userId', asyncHandler(adminController.impersonateUser));
router.post('/exit-impersonation', asyncHandler(adminController.exitImpersonation));

// Orders and shipments
router.get('/orders', asyncHandler(adminController.getAllOrders));
router.get('/shipments', asyncHandler(adminController.getAllShipments));

// Audit logs
router.get('/logs', asyncHandler(adminController.getAuditLogs));

export default router;
