import { ShipmentRepository } from './shipments.repository';
import { OrderRepository } from '../orders/orders.repository';
import { InventoryService } from '../inventory/inventory.service';
import { PaymentService } from '../payments/payments.service';
import { DriverService } from '../drivers/drivers.service';
import { OTPService } from '../otp/otp.service';
import { Shipment, ShipmentStatus, OrderStatus, DriverStatus } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';
import { validateShipmentTransition } from './shipment-state-machine';

/**
 * Shipment service for managing shipment lifecycle
 * Requirements: 6.1, 6.2, 6.6, 6.7, 6.8, 6.9, 7.5
 */
export class ShipmentService {
  constructor(
    private shipmentRepository: ShipmentRepository,
    private orderRepository: OrderRepository,
    private inventoryService: InventoryService,
    private paymentService: PaymentService,
    private driverService: DriverService,
    private otpService: OTPService
  ) {}

  /**
   * Create a new shipment
   * Requirements: 4.4
   */
  async createShipment(
    orderId: string,
    driverId: number, // Changed to number to match drivers table
    addresses: {
      pickup_address: string;
      drop_address: string;
      pickup_lat: number;
      pickup_lng: number;
      drop_lat: number;
      drop_lng: number;
    }
  ): Promise<Shipment> {
    try {
      logger.info('Creating shipment', { orderId, driverId });

      const shipment = await this.shipmentRepository.createShipment({
        order_id: parseInt(orderId), // Convert string to number for database
        driver_id: driverId,
        ...addresses,
        status: ShipmentStatus.CREATED,
      });

      logger.info('Shipment created successfully', { shipmentId: shipment.shipment_id });

      return shipment;
    } catch (error) {
      logger.error('Error creating shipment', {
        orderId,
        driverId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update shipment status with state machine validation and side effects
   * Requirements: 6.1, 6.2, 6.6, 6.7, 6.8, 6.9, 7.5
   */
  async updateStatus(
    shipmentId: string,
    userIdOrDriverId: string, // Can be userId (UUID) or driverId (number as string)
    newStatus: ShipmentStatus,
    otp?: string
  ): Promise<Shipment> {
    try {
      // Get shipment
      const shipment = await this.shipmentRepository.getShipmentById(shipmentId);

      if (!shipment) {
        throw new AppError(404, 'Shipment not found');
      }

      // Get driver to verify ownership
      const driver = await this.driverService.getDriverByUserId(userIdOrDriverId);
      
      if (!driver) {
        logger.error('Driver lookup failed', { userIdOrDriverId });
        throw new AppError(403, 'Driver not found for this user');
      }

      // Validate shipment belongs to driver
      if (shipment.driver_id !== driver.driver_id) {
        throw new AppError(403, 'Shipment does not belong to this driver');
      }

      // Validate state transition
      validateShipmentTransition(shipment.status, newStatus);

      logger.info('Updating shipment status', { shipmentId, currentStatus: shipment.status, newStatus });

      // If transitioning to DELIVERED, generate OTP
      if (newStatus === ShipmentStatus.DELIVERED) {
        const generatedOTP = await this.otpService.generateOTP(shipmentId);
        logger.info('OTP generated for delivery', { shipmentId, otp: generatedOTP });
      }

      // If transitioning to COMPLETED, verify OTP and handle side effects
      if (newStatus === ShipmentStatus.COMPLETED) {
        if (!otp) {
          throw new AppError(400, 'OTP is required to complete shipment');
        }

        // Get order items for inventory deduction
        const orderItems = await this.orderRepository.getOrderItems(shipment.order_id.toString());

        // Deduct inventory
        await this.inventoryService.deductInventory(orderItems);

        // Update driver status to AVAILABLE
        await this.driverService.updateStatus(driver.driver_id.toString(), DriverStatus.AVAILABLE);

        // Get order to calculate payment amount
        const order = await this.orderRepository.getOrderById(shipment.order_id.toString());
        if (!order) {
          throw new AppError(404, 'Order not found');
        }

        // Create payment (only if it doesn't exist)
        const existingPayment = await this.paymentService.getPaymentByOrder(shipment.order_id.toString());
        if (!existingPayment) {
          await this.paymentService.createPayment(shipment.order_id.toString(), order.total_amount);
        } else {
          logger.info('Payment already exists for order', { orderId: shipment.order_id });
        }

        // Update order status to COMPLETED
        await this.orderRepository.updateOrderStatus(shipment.order_id.toString(), OrderStatus.COMPLETED);

        // Verify OTP LAST - only after all operations succeed
        // This way if anything fails above, OTP can be retried
        await this.otpService.verifyOTP(shipmentId, otp);

        logger.info('Shipment completion side effects processed', { shipmentId });
      }

      // Update shipment status
      const updatedShipment = await this.shipmentRepository.updateShipmentStatus(
        shipmentId,
        newStatus
      );

      logger.info('Shipment status updated successfully', { shipmentId, newStatus });

      return updatedShipment;
    } catch (error) {
      logger.error('Error updating shipment status', {
        shipmentId,
        userId: userIdOrDriverId,
        newStatus,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get shipment by ID
   */
  async getShipmentById(shipmentId: string): Promise<Shipment | null> {
    try {
      return await this.shipmentRepository.getShipmentById(shipmentId);
    } catch (error) {
      logger.error('Error getting shipment', {
        shipmentId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get shipments by driver user ID
   */
  async getShipmentsByDriver(userId: string): Promise<Shipment[]> {
    try {
      const driver = await this.driverService.getDriverByUserId(userId);
      
      if (!driver) {
        return []; // No driver found for this user
      }
      
      return await this.shipmentRepository.getShipmentsByDriver(driver.driver_id.toString());
    } catch (error) {
      logger.error('Error getting shipments by driver', {
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get OTP for a shipment (for buyer to share with driver)
   * Requirements: 7.2
   */
  async getShipmentOTP(shipmentId: string, userId: string): Promise<{ otp_code: string; shipment_id: string } | null> {
    try {
      // Get shipment
      const shipment = await this.shipmentRepository.getShipmentById(shipmentId);

      if (!shipment) {
        throw new AppError(404, 'Shipment not found');
      }

      // Get order to verify buyer ownership
      const order = await this.orderRepository.getOrderById(shipment.order_id.toString());
      
      if (!order) {
        throw new AppError(404, 'Order not found for this shipment');
      }

      // Verify user is the buyer
      if (order.buyer_id !== userId) {
        throw new AppError(403, 'Only the buyer can view the OTP for this shipment');
      }

      // Check if shipment is in DELIVERED status (OTP should exist)
      if (shipment.status !== ShipmentStatus.DELIVERED && shipment.status !== ShipmentStatus.COMPLETED) {
        return null; // No OTP yet - shipment not delivered
      }

      // Get OTP from OTP service
      const otpRecord = await this.otpService['otpRepository'].getOTPByShipment(shipmentId);

      if (!otpRecord) {
        logger.warn('No OTP found for delivered shipment', { shipmentId });
        return null;
      }

      return {
        otp_code: otpRecord.otp_code,
        shipment_id: shipmentId,
      };
    } catch (error) {
      logger.error('Error getting shipment OTP', {
        shipmentId,
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get shipment by order ID
   */
  async getShipmentByOrderId(orderId: string): Promise<Shipment | null> {
    try {
      return await this.shipmentRepository.getShipmentByOrderId(orderId);
    } catch (error) {
      logger.error('Error getting shipment by order', {
        orderId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update driver's current location for real-time tracking
   * Also triggers geofencing check for proximity notifications
   */
  async updateDriverLocation(
    shipmentId: string,
    userIdOrDriverId: string,
    currentLat: number,
    currentLng: number
  ): Promise<void> {
    try {
      // Get shipment
      const shipment = await this.shipmentRepository.getShipmentById(shipmentId);

      if (!shipment) {
        throw new AppError(404, 'Shipment not found');
      }

      // Get driver to verify ownership
      const driver = await this.driverService.getDriverByUserId(userIdOrDriverId);
      
      if (!driver) {
        throw new AppError(403, 'Driver not found for this user');
      }

      // Validate shipment belongs to driver
      if (shipment.driver_id !== driver.driver_id) {
        throw new AppError(403, 'Shipment does not belong to this driver');
      }

      // Only update location if shipment is in transit
      if (shipment.status !== ShipmentStatus.IN_TRANSIT) {
        throw new AppError(400, 'Can only update location for shipments in transit');
      }

      logger.info('Updating driver location', { shipmentId, currentLat, currentLng });

      await this.shipmentRepository.updateDriverLocation(shipmentId, currentLat, currentLng);

      // Trigger geofencing check (async, don't wait)
      const { geofencingService } = await import('../../services/geofencing.service');
      geofencingService.processLocationUpdate({
        shipmentId: parseInt(shipmentId),
        driverLat: currentLat,
        driverLng: currentLng,
      }).catch(error => {
        logger.error('Geofencing check failed', { shipmentId, error });
      });
    } catch (error) {
      logger.error('Error updating driver location', {
        shipmentId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
