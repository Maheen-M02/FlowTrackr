import { Router } from 'express';
import { OrderController } from './orders.controller';
import { OrderService } from './orders.service';
import { OrderRepository } from './orders.repository';
import { InventoryService } from '../inventory/inventory.service';
import { InventoryRepository } from '../inventory/inventory.repository';
import { ShipmentService } from '../shipments/shipments.service';
import { ShipmentRepository } from '../shipments/shipments.repository';
import { DriverService } from '../drivers/drivers.service';
import { DriverRepository } from '../drivers/drivers.repository';
import { PaymentService } from '../payments/payments.service';
import { PaymentRepository } from '../payments/payments.repository';
import { OTPService } from '../otp/otp.service';
import { OTPRepository } from '../otp/otp.repository';
import { supabaseClient } from '../../config/supabase';
import { authMiddleware } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validation.middleware';
import { UserRole } from '../../types/common.types';
import {
  createOrderSchema,
  confirmOrderSchema,
} from '../../validators/api.schemas';

/**
 * Order routes
 * Requirements: 2.3, 16.2, 16.3, 16.5, 16.6
 */

// Initialize dependencies
const orderRepository = new OrderRepository(supabaseClient);
const inventoryRepository = new InventoryRepository(supabaseClient);
const shipmentRepository = new ShipmentRepository(supabaseClient);
const driverRepository = new DriverRepository(supabaseClient);
const paymentRepository = new PaymentRepository(supabaseClient);
const otpRepository = new OTPRepository(supabaseClient);

const inventoryService = new InventoryService(inventoryRepository);
const driverService = new DriverService(driverRepository);
const paymentService = new PaymentService(paymentRepository);
const otpService = new OTPService(otpRepository);

const shipmentService = new ShipmentService(
  shipmentRepository,
  orderRepository,
  inventoryService,
  paymentService,
  driverService,
  otpService
);

const orderService = new OrderService(orderRepository, inventoryService);
const orderController = new OrderController(orderService, shipmentService, driverService);

const router = Router();

/**
 * POST /api/v1/orders
 * Create a new order (BUYER only)
 * Requirements: 3.1-3.7, 16.3
 */
router.post(
  '/',
  authMiddleware,
  requireRole(UserRole.BUYER),
  validate(createOrderSchema),
  orderController.createOrder
);

/**
 * POST /api/v1/orders/:id/confirm
 * Confirm an order (SELLER only)
 * Requirements: 4.1-4.6, 16.3
 */
router.post(
  '/:id/confirm',
  authMiddleware,
  requireRole(UserRole.SELLER),
  validate(confirmOrderSchema),
  orderController.confirmOrder
);

/**
 * POST /api/v1/orders/:id/reject
 * Reject an order (SELLER only)
 * Requirements: 5.1-5.5, 16.3
 */
router.post(
  '/:id/reject',
  authMiddleware,
  requireRole(UserRole.SELLER),
  orderController.rejectOrder
);

/**
 * GET /api/v1/orders/:id
 * Get order details
 * Requirements: 16.3
 */
router.get(
  '/:id/shipment',
  authMiddleware,
  orderController.getOrderShipment
);

/**
 * GET /api/v1/orders/:id
 * Get order details
 * Requirements: 16.3
 */
router.get(
  '/:id',
  authMiddleware,
  orderController.getOrderById
);

/**
 * GET /api/v1/orders
 * Get my orders (buyer or seller specific)
 * Requirements: 16.3
 */
router.get(
  '/',
  authMiddleware,
  orderController.getMyOrders
);

export default router;
