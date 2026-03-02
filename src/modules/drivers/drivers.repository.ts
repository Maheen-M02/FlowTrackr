import { BaseRepository } from '../../repositories/base.repository';
import { ISupabaseClient } from '../../config/supabase';
import { Driver, DriverStatus } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * Driver repository for managing drivers
 * Requirements: 18.2, 18.3, 18.4
 */
export class DriverRepository extends BaseRepository<Driver> {
  constructor(client: ISupabaseClient) {
    super(client, 'drivers');
  }

  /**
   * Get driver by user ID
   * Requirements: 18.2
   */
  async getDriverByUserId(userId: string): Promise<Driver | null> {
    try {
      logger.info('getDriverByUserId called', { userId, userIdType: typeof userId });
      
      const client = this.client.getClient();
      logger.info('Supabase client info', { 
        hasClient: !!client,
        clientType: typeof client
      });
      
      // Don't use .single() - it causes PGRST116 errors in some cases
      const { data, error } = await client
        .from('drivers')
        .select('*')
        .eq('user_id', userId);
      
      logger.info('getDriverByUserId query result', { 
        dataLength: data ? data.length : 0,
        data: data,
        error: error ? { code: error.code, message: error.message, details: error.details } : null 
      });
      
      if (error) {
        logger.error('Error getting driver by user ID', { userId, error });
        throw error;
      }
      
      if (!data || data.length === 0) {
        logger.warn('No driver found for user_id', { userId });
        return null;
      }
      
      return data[0] as Driver;
    } catch (error) {
      logger.error('Error getting driver by user ID', {
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get driver by ID
   * Requirements: 18.2
   */
  async getDriverById(driverId: string): Promise<Driver | null> {
    try {
      return await this.findById(driverId, 'driver_id');
    } catch (error) {
      logger.error('Error getting driver by ID', {
        driverId,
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
      return await this.findAll('status = $1', [DriverStatus.AVAILABLE], 'driver_id');
    } catch (error) {
      logger.error('Error getting available drivers', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update driver status
   * Requirements: 18.2, 18.4
   * Uses direct Supabase client to bypass execute_sql RPC issues
   */
  async updateDriverStatus(driverId: string, status: DriverStatus): Promise<Driver> {
    try {
      logger.info('updateDriverStatus called', { driverId, driverIdType: typeof driverId, status });
      
      // Use direct Supabase client instead of execute_sql RPC
      const parsedDriverId = parseInt(driverId);
      logger.info('Parsed driver ID', { parsedDriverId, parsedType: typeof parsedDriverId });
      
      const { data, error } = await this.client.getClient()
        .from('drivers')
        .update({
          status: status,
        })
        .eq('driver_id', parsedDriverId)
        .select();
      
      logger.info('Update query result', { 
        dataLength: data ? data.length : 0, 
        error: error ? error.message : null,
        data: data 
      });
      
      if (error) {
        logger.error('Supabase update error', { error, driverId, status });
        throw new AppError(500, `Failed to update driver status: ${error.message}`);
      }
      
      if (!data || data.length === 0) {
        logger.error('No driver found after update', { driverId, parsedDriverId, status });
        throw new AppError(404, 'Driver not found');
      }
      
      // Return the first (and should be only) result
      logger.info('Driver status updated', { driverId, status });
      return data[0] as Driver;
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
   * Assign driver to shipment
   * Requirements: 18.4
   */
  async assignToShipment(driverId: string, shipmentId: string): Promise<void> {
    try {
      // This could be implemented as updating a current_shipment_id field on drivers table
      // For now, we'll just update the status to BUSY
      await this.updateDriverStatus(driverId, DriverStatus.BUSY);
      
      logger.info('Driver assigned to shipment', { driverId, shipmentId });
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
