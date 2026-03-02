import { supabaseClient } from '../config/supabase';
import { notificationsService } from '../modules/notifications/notifications.service';
import { logger } from '../utils/logger';

/**
 * Geofencing Service
 * Monitors driver location and triggers notifications when driver is near delivery location
 */

interface LocationUpdate {
  shipmentId: number;
  driverLat: number;
  driverLng: number;
}

interface ShipmentLocation {
  shipment_id: number;
  order_id: number;
  buyer_user_id: string;
  drop_lat: number;
  drop_lng: number;
  drop_address: string;
  status: string;
  proximity_notified: boolean;
}

class GeofencingService {
  private readonly PROXIMITY_THRESHOLD_METERS = 500;
  private readonly EARTH_RADIUS_KM = 6371;

  /**
   * Calculate distance between two coordinates using Haversine formula
   * Returns distance in meters
   */
  private calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number {
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanceKm = this.EARTH_RADIUS_KM * c;
    
    return distanceKm * 1000; // Convert to meters
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Check if driver is within proximity threshold and send notification
   */
  async checkProximityAndNotify(locationUpdate: LocationUpdate): Promise<void> {
    try {
      const { shipmentId, driverLat, driverLng } = locationUpdate;

      // Get shipment details with delivery location
      const { data: shipment, error } = await supabaseClient
        .getClient()
        .from('shipments')
        .select(`
          shipment_id,
          order_id,
          drop_lat,
          drop_lng,
          drop_address,
          status,
          proximity_notified,
          orders!inner(buyer_user_id)
        `)
        .eq('shipment_id', shipmentId)
        .eq('status', 'IN_TRANSIT')
        .single();

      if (error || !shipment) {
        logger.warn('Shipment not found or not in transit', { shipmentId, error });
        return;
      }

      // Skip if already notified
      if (shipment.proximity_notified) {
        return;
      }

      // Check if delivery location coordinates exist
      if (!shipment.drop_lat || !shipment.drop_lng) {
        logger.warn('Delivery location coordinates missing', { shipmentId });
        return;
      }

      // Calculate distance
      const distance = this.calculateDistance(
        driverLat,
        driverLng,
        shipment.drop_lat,
        shipment.drop_lng
      );

      logger.info('Proximity check', {
        shipmentId,
        distance: Math.round(distance),
        threshold: this.PROXIMITY_THRESHOLD_METERS,
      });

      // If within threshold, send notification
      if (distance <= this.PROXIMITY_THRESHOLD_METERS) {
        await this.sendProximityNotification(shipment, Math.round(distance));
        
        // Mark as notified to prevent duplicate notifications
        await supabaseClient
          .getClient()
          .from('shipments')
          .update({ proximity_notified: true })
          .eq('shipment_id', shipmentId);

        logger.info('Proximity notification sent', { shipmentId, distance: Math.round(distance) });
      }
    } catch (error) {
      logger.error('Error in proximity check', { error, locationUpdate });
    }
  }

  /**
   * Send proximity notification to buyer
   */
  private async sendProximityNotification(
    shipment: any,
    distance: number
  ): Promise<void> {
    const buyerUserId = shipment.orders.buyer_user_id;

    await notificationsService.create({
      userId: buyerUserId,
      type: 'DRIVER_NEARBY',
      title: '🚚 Driver Nearby!',
      message: `Your delivery driver is approximately ${distance}m away from your location. Please be ready to receive your order.`,
      metadata: {
        shipment_id: shipment.shipment_id,
        order_id: shipment.order_id,
        distance_meters: distance,
        delivery_address: shipment.drop_address,
      },
    });
  }

  /**
   * Process driver location update
   * Called when driver updates their location during trip
   */
  async processLocationUpdate(locationUpdate: LocationUpdate): Promise<void> {
    await this.checkProximityAndNotify(locationUpdate);
  }

  /**
   * Batch process multiple location updates
   */
  async processBatchLocationUpdates(updates: LocationUpdate[]): Promise<void> {
    await Promise.all(
      updates.map(update => this.checkProximityAndNotify(update))
    );
  }
}

export const geofencingService = new GeofencingService();
