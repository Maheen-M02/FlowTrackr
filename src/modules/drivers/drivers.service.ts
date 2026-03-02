import { DriverRepository } from './drivers.repository';
import { Driver, DriverStatus } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * Driver service for managing driver status and assignments
 * Requirements: 18.2, 18.3, 18.4, 18.5
 */
export class DriverService {
  constructor(private driverRepository: DriverRepository) {}

  /**
   * Get driver by user ID
   */
  async getDriverByUserId(userId: string): Promise<Driver | null> {
    try {
      return await this.driverRepository.getDriverByUserId(userId);
    } catch (error) {
      logger.error('Error getting driver by user ID', {
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update driver status
   * Requirements: 18.2
   */
  async updateStatus(driverId: string, status: DriverStatus): Promise<Driver> {
    try {
      logger.info('Updating driver status', { driverId, status });

      const driver = await this.driverRepository.updateDriverStatus(driverId, status);

      logger.info('Driver status updated successfully', { driverId, status });

      return driver;
    } catch (error) {
      logger.error('Error updating driver status', {
        driverId,
        status,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get available drivers
   * Requirements: 18.3
   */
  async getAvailableDrivers(): Promise<Driver[]> {
    try {
      return await this.driverRepository.getAvailableDrivers();
    } catch (error) {
      logger.error('Error getting available drivers', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get driver by ID
   */
  async getDriverById(driverId: string): Promise<Driver | null> {
    try {
      return await this.driverRepository.getDriverById(driverId);
    } catch (error) {
      logger.error('Error getting driver', {
        driverId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Assign driver to shipment with validation
   * Requirements: 18.4, 18.5
   */
  async assignToShipment(driverId: string, shipmentId: string): Promise<void> {
    try {
      // Get driver
      const driver = await this.driverRepository.getDriverById(driverId);

      if (!driver) {
        throw new AppError(404, 'Driver not found');
      }

      // Validate driver is AVAILABLE
      if (driver.status !== DriverStatus.AVAILABLE) {
        throw new AppError(400, 'Driver is not available for assignment');
      }

      logger.info('Assigning driver to shipment', { driverId, shipmentId });

      // Assign to shipment (updates status to BUSY)
      await this.driverRepository.assignToShipment(driverId, shipmentId);

      logger.info('Driver assigned successfully', { driverId, shipmentId });
    } catch (error) {
      logger.error('Error assigning driver to shipment', {
        driverId,
        shipmentId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
