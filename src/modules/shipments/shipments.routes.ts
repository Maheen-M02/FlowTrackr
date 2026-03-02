import { Router } from 'express';
import { ShipmentController } from './shipments.controller';
import { ShipmentService } from './shipments.service';
import { ShipmentRepository } from './shipments.repository';
import { OrderRepository } from '../orders/orders.repository';
import { InventoryService } from '../inventory/inventory.service';
import { InventoryRepository } from '../inventory/inventory.repository';
import { DriverService } from '../drivers/drivers.service';
import { DriverRepository } from '../drivers/drivers.repository';
import { OTPService } from '../otp/otp.service';
import { OTPRepository } from '../otp/otp.repository';
import { PaymentService } from '../payments/payments.service';
import { PaymentRepository } from '../payments/payments.repository';
import { NotificationService } from '../notifications/notifications.service';
import { NotificationRepository } from '../notifications/notifications.repository';
import { supabaseClient } from '../../config/supabase';
import { authMiddleware } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validation.middleware';
import { UserRole } from '../../types/common.types';
import { updateShipmentStatusSchema } from '../../validators/api.schemas';

/**
 * Shipment routes
 * Requirements: 2.3, 16.2, 16.3, 16.5, 16.6
 */

// Initialize dependencies
const shipmentRepository = new ShipmentRepository(supabaseClient);
const orderRepository = new OrderRepository(supabaseClient);
const inventoryRepository = new InventoryRepository(supabaseClient);
const inventoryService = new InventoryService(inventoryRepository);
const driverRepository = new DriverRepository(supabaseClient);
const driverService = new DriverService(driverRepository);
const otpRepository = new OTPRepository(supabaseClient);
const otpService = new OTPService(otpRepository);
const paymentRepository = new PaymentRepository(supabaseClient);
const paymentService = new PaymentService(paymentRepository);
const notificationRepository = new NotificationRepository(supabaseClient);
const notificationService = new NotificationService(notificationRepository);

const shipmentService = new ShipmentService(
  shipmentRepository,
  orderRepository,
  inventoryService,
  paymentService,
  driverService,
  otpService
);
const shipmentController = new ShipmentController(shipmentService, notificationService);

const router = Router();

/**
 * GET /api/v1/shipments/driver/my-deliveries
 * Get active deliveries for driver
 * Requirements: 16.3
 * IMPORTANT: Must be before /:id routes to avoid matching "driver" as an ID
 */
router.get(
  '/driver/my-deliveries',
  authMiddleware,
  requireRole(UserRole.DRIVER),
  shipmentController.getMyDeliveries
);

/**
 * GET /api/v1/shipments/driver/all-deliveries
 * Get all deliveries for driver (including completed)
 * Requirements: 16.3
 * IMPORTANT: Must be before /:id routes to avoid matching "driver" as an ID
 */
router.get(
  '/driver/all-deliveries',
  authMiddleware,
  requireRole(UserRole.DRIVER),
  shipmentController.getAllMyDeliveries
);

/**
 * GET /api/v1/shipments/driver/stats
 * Get driver statistics
 * Requirements: 16.3
 */
router.get(
  '/driver/stats',
  authMiddleware,
  requireRole(UserRole.DRIVER),
  shipmentController.getDriverStats
);

/**
 * GET /api/v1/shipments/:id/status
 * Get shipment status only
 */
router.get(
  '/:id/status',
  authMiddleware,
  shipmentController.getShipmentStatus
);

/**
 * GET /api/v1/shipments/:id/otp
 * Get OTP for shipment (BUYER only)
 * Requirements: 7.2
 */
router.get(
  '/:id/otp',
  authMiddleware,
  requireRole(UserRole.BUYER),
  shipmentController.getShipmentOTP
);

/**
 * POST /api/v1/shipments/:id/start-trip
 * Start delivery trip
 * Requirements: 16.3
 */
router.post(
  '/:id/start-trip',
  authMiddleware,
  requireRole(UserRole.DRIVER),
  shipmentController.startTrip
);

/**
 * POST /api/v1/shipments/:id/complete-delivery
 * Mark delivery as complete
 * Requirements: 16.3
 */
router.post(
  '/:id/complete-delivery',
  authMiddleware,
  requireRole(UserRole.DRIVER),
  shipmentController.completeDelivery
);

/**
 * POST /api/v1/shipments/:id/update-location
 * Update driver's current location for real-time tracking
 * Requirements: Real-time tracking
 */
router.post(
  '/:id/update-location',
  authMiddleware,
  requireRole(UserRole.DRIVER),
  shipmentController.updateDriverLocation
);

/**
 * PATCH /api/v1/shipments/:id/status
 * Update shipment status (DRIVER only)
 * Requirements: 6.1-6.11, 16.3
 */
router.patch(
  '/:id/status',
  authMiddleware,
  requireRole(UserRole.DRIVER),
  validate(updateShipmentStatusSchema),
  shipmentController.updateStatus
);

/**
 * GET /api/v1/shipments/:id
 * Get shipment details
 * Requirements: 16.3
 */
router.get(
  '/:id',
  authMiddleware,
  shipmentController.getShipmentById
);

/**
 * GET /api/v1/shipments
 * Get my shipments (driver specific)
 * Requirements: 16.3
 */
router.get(
  '/',
  authMiddleware,
  requireRole(UserRole.DRIVER),
  shipmentController.getMyShipments
);

export default router;
