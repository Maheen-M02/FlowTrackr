import { BaseRepository } from '../../repositories/base.repository';
import { ISupabaseClient } from '../../config/supabase';
import { Shipment, ShipmentStatus } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * Shipment repository for managing shipments
 * Requirements: 4.4, 6.1
 */
export class ShipmentRepository extends BaseRepository<Shipment> {
  constructor(client: ISupabaseClient) {
    super(client, 'shipments');
  }

  /**
   * Create a new shipment
   * Requirements: 4.4
   * Uses direct Supabase client to bypass execute_sql RPC issues
   */
  async createShipment(shipmentData: {
    order_id: number; // Changed to number to match database
    driver_id: number; // Changed to number to match drivers table
    pickup_address: string;
    drop_address: string;
    pickup_lat: number;
    pickup_lng: number;
    drop_lat: number;
    drop_lng: number;
    status: ShipmentStatus;
  }): Promise<Shipment> {
    try {
      // Use direct Supabase client instead of execute_sql RPC
      // This properly bypasses RLS with SERVICE_ROLE_KEY
      const { data, error } = await this.client.getClient()
        .from('shipments')
        .insert({
          order_id: shipmentData.order_id,
          driver_id: shipmentData.driver_id,
          pickup_address: shipmentData.pickup_address,
          drop_address: shipmentData.drop_address,
          pickup_lat: shipmentData.pickup_lat,
          pickup_lng: shipmentData.pickup_lng,
          drop_lat: shipmentData.drop_lat,
          drop_lng: shipmentData.drop_lng,
          status: shipmentData.status,
        })
        .select()
        .single();
      
      if (error) {
        logger.error('Supabase insert error', { error, shipmentData });
        throw new AppError(500, `Failed to create shipment: ${error.message}`);
      }
      
      if (!data) {
        throw new AppError(500, 'Failed to create shipment - no data returned');
      }
      
      logger.info('Shipment created successfully', { shipmentId: data.shipment_id });
      return data as Shipment;
    } catch (error) {
      logger.error('Error creating shipment', {
        shipmentData,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get shipment by ID
   * Requirements: 6.1
   */
  async getShipmentById(shipmentId: string): Promise<Shipment | null> {
    try {
      return await this.findById(shipmentId, 'shipment_id');
    } catch (error) {
      logger.error('Error getting shipment by ID', {
        shipmentId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get shipments by driver ID
   * Requirements: 6.1
   */
  async getShipmentsByDriver(driverId: string): Promise<Shipment[]> {
    try {
      // Convert string to number for comparison
      return await this.findAll('driver_id = $1', [parseInt(driverId)], 'created_at DESC');
    } catch (error) {
      logger.error('Error getting shipments by driver', {
        driverId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update shipment status
   * Requirements: 6.1
   * Uses direct Supabase client to bypass execute_sql RPC issues
   */
  async updateShipmentStatus(shipmentId: string, status: ShipmentStatus): Promise<Shipment> {
    try {
      // Use direct Supabase client instead of execute_sql RPC
      const { data, error } = await this.client.getClient()
        .from('shipments')
        .update({
          status: status,
          updated_at: new Date().toISOString(),
        })
        .eq('shipment_id', parseInt(shipmentId))
        .select()
        .single();
      
      if (error) {
        logger.error('Supabase update error', { error, shipmentId, status });
        throw new AppError(500, `Failed to update shipment status: ${error.message}`);
      }
      
      if (!data) {
        throw new AppError(404, 'Shipment not found');
      }
      
      logger.info('Shipment status updated', { shipmentId, status });
      return data as Shipment;
    } catch (error) {
      logger.error('Error updating shipment status', {
        shipmentId,
        status,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get shipment by order ID
   * Requirements: 6.1
   */
  async getShipmentByOrderId(orderId: string): Promise<Shipment | null> {
    try {
      return await this.findOne('order_id = $1', [orderId]);
    } catch (error) {
      logger.error('Error getting shipment by order ID', {
        orderId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update driver's current location for real-time tracking
   */
  async updateDriverLocation(shipmentId: string, currentLat: number, currentLng: number): Promise<void> {
    try {
      const { error } = await this.client.getClient()
        .from('shipments')
        .update({
          driver_current_lat: currentLat,
          driver_current_lng: currentLng,
          last_location_update: new Date().toISOString(),
        })
        .eq('shipment_id', parseInt(shipmentId));
      
      if (error) {
        logger.error('Supabase update location error', { error, shipmentId });
        throw new AppError(500, `Failed to update driver location: ${error.message}`);
      }
      
      logger.info('Driver location updated', { shipmentId, currentLat, currentLng });
    } catch (error) {
      logger.error('Error updating driver location', {
        shipmentId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
