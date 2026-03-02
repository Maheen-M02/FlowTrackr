import { Response, NextFunction } from 'express';
import { OrderService } from './orders.service';
import { ShipmentService } from '../shipments/shipments.service';
import { DriverService } from '../drivers/drivers.service';
import { AuthenticatedRequest } from '../../types/api.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * Order controller handling HTTP requests for order operations
 * Requirements: 1.4, 3.7, 10.2, 10.3
 */
export class OrderController {
  constructor(
    private orderService: OrderService,
    private shipmentService: ShipmentService,
    private driverService: DriverService
  ) {}

  /**
   * Create a new order (BUYER only)
   * POST /api/v1/orders
   * Requirements: 3.1-3.7
   */
  createOrder = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { sellerId, items } = req.body;
      const buyerId = req.user!.userId;

      logger.info('Creating order', { buyerId, sellerId, itemCount: items?.length });

      // Transform items to match expected format (keep productId as number)
      const transformedItems = items.map((item: any) => ({
        product_id: item.productId, // Keep as number - database expects integer
        quantity: item.quantity,
        price_per_unit: item.pricePerUnit
      }));

      const order = await this.orderService.createOrder(buyerId, sellerId, transformedItems);

      res.status(201).json({
        success: true,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Confirm an order (SELLER only)
   * POST /api/v1/orders/:id/confirm
   * Requirements: 4.1-4.6
   * Auto-creates shipment and assigns driver
   */
  confirmOrder = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: orderId } = req.params;
      const sellerId = req.user!.userId;
      const { pickupLat, pickupLng, pickupAddress, dropLat, dropLng, dropAddress } = req.body;

      logger.info('Confirming order', { orderId, sellerId, hasLocationData: !!(pickupLat && dropLat) });

      // Confirm the order
      const order = await this.orderService.confirmOrder(orderId, sellerId);

      // Get order details for shipment creation
      const orderDetails = await this.orderService.getOrderById(orderId);
      if (!orderDetails) {
        throw new AppError(404, 'Order not found after confirmation');
      }

      // Get an available driver
      const availableDrivers = await this.driverService.getAvailableDrivers();
      if (availableDrivers.length === 0) {
        logger.warn('No drivers available for shipment', { orderId });
        // Still return success but note that shipment creation failed
        res.status(200).json({
          success: true,
          data: order,
          message: 'Order confirmed but no drivers available. Shipment will be created when driver becomes available.',
        });
        return;
      }

      // Assign first available driver (can be enhanced with location-based assignment)
      const driver = availableDrivers[0];

      // Use provided location data or fall back to defaults
      const shipmentData = {
        pickup_address: pickupAddress || 'Seller Location',
        drop_address: dropAddress || orderDetails.delivery_address || 'Buyer Location',
        pickup_lat: pickupLat || 0,
        pickup_lng: pickupLng || 0,
        drop_lat: dropLat || orderDetails.delivery_latitude || 0,
        drop_lng: dropLng || orderDetails.delivery_longitude || 0,
      };

      // Create shipment with delivery address from order
      const shipment = await this.shipmentService.createShipment(
        orderId,
        driver.driver_id, // Pass as integer (shipments table uses INTEGER)
        shipmentData
      );

      logger.info('Shipment created and driver assigned', {
        orderId,
        shipmentId: shipment.shipment_id,
        driverId: driver.driver_id,
        hasValidCoordinates: !!(pickupLat && dropLat),
      });

      res.status(200).json({
        success: true,
        data: {
          order,
          shipment,
        },
        message: 'Order confirmed and shipment created successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Reject an order (SELLER only)
   * POST /api/v1/orders/:id/reject
   * Requirements: 5.1-5.5
   */
  rejectOrder = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: orderId } = req.params;
      const sellerId = req.user!.userId;

      logger.info('Rejecting order', { orderId, sellerId });

      const order = await this.orderService.rejectOrder(orderId, sellerId);

      res.status(200).json({
        success: true,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get order by ID
   * GET /api/v1/orders/:id
   */
  getOrderById = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: orderId } = req.params;
      const userId = req.user!.userId;

      logger.info('Getting order by ID', { orderId, userId });

      const order = await this.orderService.getOrderById(orderId);

      if (!order) {
        throw new AppError(404, 'Order not found');
      }

      // Verify user has access to this order
      if (order.buyer_id !== userId && order.seller_id !== userId) {
        throw new AppError(403, 'Access denied to this order');
      }

      res.status(200).json({
        success: true,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get my orders (buyer or seller specific)
   * GET /api/v1/orders
   */
  getMyOrders = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const role = req.user!.role;

      logger.info('Getting my orders', { userId, role });

      let orders;
      if (role === 'BUYER') {
        orders = await this.orderService.getOrdersByBuyer(userId);
      } else if (role === 'SELLER') {
        orders = await this.orderService.getOrdersBySeller(userId);
      } else {
        throw new AppError(403, 'Only buyers and sellers can view orders');
      }

      res.status(200).json({
        success: true,
        data: orders,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get shipment for an order
   * GET /api/v1/orders/:id/shipment
   */
  getOrderShipment = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: orderId } = req.params;
      const userId = req.user!.userId;

      logger.info('Getting order shipment', { orderId, userId });

      // Verify user has access to this order
      const order = await this.orderService.getOrderById(orderId);
      if (!order) {
        throw new AppError(404, 'Order not found');
      }

      if (order.buyer_id !== userId && order.seller_id !== userId) {
        throw new AppError(403, 'Access denied to this order');
      }

      // Get shipment for this order
      const shipment = await this.shipmentService.getShipmentByOrderId(orderId);

      res.status(200).json({
        success: true,
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };
}
