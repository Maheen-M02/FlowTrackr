/**
 * API request and response types
 */

import { Request } from 'express';
import { OrderStatus, ShipmentStatus, OrderItem } from './database.types';
import { AuthenticatedUser } from './common.types';

/**
 * Express Request with authenticated user
 * Note: user is optional to satisfy Express type system, but will be present after authentication middleware
 */
export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

/**
 * Create order request
 */
export interface CreateOrderRequest {
  sellerId: string;
  items: {
    productId: string;
    quantity: number;
    pricePerUnit: number;
  }[];
}

/**
 * Create order response
 */
export interface CreateOrderResponse {
  orderId: string;
  buyerId: string;
  sellerId: string;
  status: OrderStatus;
  totalAmount: number;
  items: OrderItem[];
  createdAt: Date;
}

/**
 * Confirm order request
 */
export interface ConfirmOrderRequest {
  driverId: string;
  pickupAddress: string;
  dropAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropLat: number;
  dropLng: number;
}

/**
 * Update shipment status request
 */
export interface UpdateShipmentStatusRequest {
  status: ShipmentStatus;
  otp?: string;
}

/**
 * Update shipment status response
 */
export interface UpdateShipmentStatusResponse {
  shipmentId: string;
  status: ShipmentStatus;
  updatedAt: Date;
}
