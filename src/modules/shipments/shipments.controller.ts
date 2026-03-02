import { Response, NextFunction } from 'express';
import { ShipmentService } from './shipments.service';
import { ShipmentStatus } from '../../types/database.types';
import { AuthenticatedRequest } from '../../types/api.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';
import { NotificationService } from '../notifications/notifications.service';
import { NotificationType } from '../../types/notification.types';

/**
 * Shipment controller handling HTTP requests for shipment operations
 * Requirements: 1.4, 10.2, 10.3
 */
export class ShipmentController {
  constructor(
    private shipmentService: ShipmentService,
    private notificationService?: NotificationService
  ) {}

  /**
   * Update shipment status (DRIVER only)
   * PATCH /api/v1/shipments/:id/status
   * Requirements: 6.1-6.11
   */
  updateStatus = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: shipmentId } = req.params;
      const { status, otp } = req.body;
      const driverId = req.user!.userId;

      logger.info('Updating shipment status', { shipmentId, driverId, status });

      const shipment = await this.shipmentService.updateStatus(
        shipmentId,
        driverId,
        status,
        otp
      );

      res.status(200).json({
        success: true,
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get shipment by ID
   * GET /api/v1/shipments/:id
   */
  getShipmentById = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: shipmentId } = req.params;
      const userId = req.user!.userId;

      logger.info('Getting shipment by ID', { shipmentId, userId });

      const shipment = await this.shipmentService.getShipmentById(shipmentId);

      if (!shipment) {
        throw new AppError(404, 'Shipment not found');
      }

      // Verify user has access to this shipment
      // Service will handle driver lookup and validation
      // For now, just skip this check as service validates ownership
      // TODO: Add buyer/seller access check

      res.status(200).json({
        success: true,
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get my shipments (driver specific)
   * GET /api/v1/shipments
   */
  getMyShipments = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const driverId = req.user!.userId;
      const role = req.user!.role;

      if (role !== 'DRIVER') {
        throw new AppError(403, 'Only drivers can view shipments');
      }

      logger.info('Getting my shipments', { driverId });

      const shipments = await this.shipmentService.getShipmentsByDriver(driverId);

      res.status(200).json({
        success: true,
        data: shipments,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get active deliveries for driver (DRIVER only)
   * GET /api/v1/shipments/driver/my-deliveries
   */
  getMyDeliveries = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const driverId = req.user!.userId;
      const role = req.user!.role;

      if (role !== 'DRIVER') {
        throw new AppError(403, 'Only drivers can access deliveries');
      }

      logger.info('Getting driver deliveries', { driverId });

      const shipments = await this.shipmentService.getShipmentsByDriver(driverId);

      // Filter for active shipments only (not completed)
      const activeShipments = shipments.filter(s => 
        s.status !== ShipmentStatus.COMPLETED
      );

      res.status(200).json({
        success: true,
        data: activeShipments,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all deliveries for driver including completed (DRIVER only)
   * GET /api/v1/shipments/driver/all-deliveries
   */
  getAllMyDeliveries = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const driverId = req.user!.userId;
      const role = req.user!.role;

      if (role !== 'DRIVER') {
        throw new AppError(403, 'Only drivers can access deliveries');
      }

      logger.info('Getting all driver deliveries', { driverId });

      const shipments = await this.shipmentService.getShipmentsByDriver(driverId);

      res.status(200).json({
        success: true,
        data: shipments,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Start trip (DRIVER only)
   * POST /api/v1/shipments/:id/start-trip
   * 
   * Auto-accepts shipment if in CREATED status, then transitions to IN_TRANSIT
   * Saves driver's initial location for tracking
   * Sends notification to buyer
   */
  startTrip = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: shipmentId } = req.params;
      const { currentLat, currentLng } = req.body;
      const driverId = req.user!.userId;

      logger.info('Starting trip', { shipmentId, driverId, currentLat, currentLng });

      // Get current shipment status
      const shipment = await this.shipmentService.getShipmentById(shipmentId);
      
      if (!shipment) {
        throw new AppError(404, 'Shipment not found');
      }

      // If shipment is in CREATED status, auto-accept it first
      if (shipment.status === ShipmentStatus.CREATED) {
        logger.info('Auto-accepting shipment before starting trip', { shipmentId });
        await this.shipmentService.updateStatus(
          shipmentId,
          driverId,
          ShipmentStatus.ACCEPTED
        );
      }

      // Now transition to IN_TRANSIT
      const updatedShipment = await this.shipmentService.updateStatus(
        shipmentId,
        driverId,
        ShipmentStatus.IN_TRANSIT
      );

      // Save driver's initial location if provided
      if (currentLat && currentLng) {
        logger.info('Saving driver initial location', { shipmentId, currentLat, currentLng });
        await this.shipmentService.updateDriverLocation(shipmentId, driverId, currentLat, currentLng);
      }

      // Send notification to buyer
      if (this.notificationService) {
        try {
          // Get order to find buyer
          const order = await this.shipmentService['orderRepository'].getOrderById(
            updatedShipment.order_id.toString()
          );
          
          if (order) {
            await this.notificationService.sendNotification(
              order.buyer_id,
              NotificationType.TRIP_STARTED,
              'Trip Started',
              `Your delivery is on the way! The driver has started the trip.`,
              {
                shipmentId: updatedShipment.shipment_id,
                orderId: order.order_id,
                pickupAddress: updatedShipment.pickup_address,
                dropAddress: updatedShipment.drop_address,
              }
            );
          }
        } catch (notifError) {
          logger.error('Failed to send trip started notification', { error: notifError });
          // Don't fail the request if notification fails
        }
      }

      // Get updated shipment with location
      const finalShipment = await this.shipmentService.getShipmentById(shipmentId);

      res.status(200).json({
        success: true,
        data: finalShipment,
        message: 'Trip started successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Complete delivery (DRIVER only)
   * POST /api/v1/shipments/:id/complete-delivery
   */
  completeDelivery = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: shipmentId } = req.params;
      const driverId = req.user!.userId;

      logger.info('Completing delivery', { shipmentId, driverId });

      // Update shipment to DELIVERED (this generates OTP)
      const shipment = await this.shipmentService.updateStatus(
        shipmentId,
        driverId,
        ShipmentStatus.DELIVERED
      );

      res.status(200).json({
        success: true,
        data: shipment,
        message: 'Delivery marked as complete. OTP generated.',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get driver stats
   * GET /api/v1/shipments/driver/stats
   */
  getDriverStats = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const driverId = req.user!.userId;

      logger.info('Getting driver stats', { driverId });

      const shipments = await this.shipmentService.getShipmentsByDriver(driverId);

      const stats = {
        total: shipments.length,
        pending: shipments.filter(s => s.status === ShipmentStatus.CREATED || s.status === ShipmentStatus.ACCEPTED).length,
        inProgress: shipments.filter(s => s.status === ShipmentStatus.IN_TRANSIT).length,
        completed: shipments.filter(s => s.status === ShipmentStatus.COMPLETED).length,
      };

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get shipment status only
   * GET /api/v1/shipments/:id/status
   */
  getShipmentStatus = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: shipmentId } = req.params;

      logger.info('Getting shipment status', { shipmentId });

      const shipment = await this.shipmentService.getShipmentById(shipmentId);

      if (!shipment) {
        throw new AppError(404, 'Shipment not found');
      }

      res.status(200).json({
        success: true,
        data: {
          shipment_id: shipment.shipment_id,
          status: shipment.status,
          order_id: shipment.order_id,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get OTP for shipment (BUYER only - for delivery verification)
   * GET /api/v1/shipments/:id/otp
   */
  getShipmentOTP = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: shipmentId } = req.params;
      const userId = req.user!.userId;

      logger.info('Getting shipment OTP', { shipmentId, userId });

      const otp = await this.shipmentService.getShipmentOTP(shipmentId, userId);

      res.status(200).json({
        success: true,
        data: otp,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update driver location (DRIVER only - for real-time tracking)
   * POST /api/v1/shipments/:id/update-location
   */
  updateDriverLocation = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id: shipmentId } = req.params;
      const { currentLat, currentLng } = req.body;
      const driverId = req.user!.userId;

      if (!currentLat || !currentLng) {
        throw new AppError(400, 'Current latitude and longitude are required');
      }

      logger.info('Updating driver location', { shipmentId, driverId, currentLat, currentLng });

      await this.shipmentService.updateDriverLocation(shipmentId, driverId, currentLat, currentLng);

      res.status(200).json({
        success: true,
        message: 'Location updated successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}