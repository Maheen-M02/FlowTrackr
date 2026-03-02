/**
 * Database entity types matching Supabase schema
 */

import { UserRole } from './common.types';

/**
 * Order status enum
 */
export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
}

/**
 * Shipment status enum
 */
export enum ShipmentStatus {
  CREATED = 'CREATED',
  ACCEPTED = 'ACCEPTED',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
}

/**
 * Driver status enum
 */
export enum DriverStatus {
  AVAILABLE = 'AVAILABLE',
  BUSY = 'BUSY',
  OFFLINE = 'OFFLINE',
}

/**
 * Payment status enum
 * Must match database constraint: INITIATED, SUCCESS, FAILED, PENDING
 */
export enum PaymentStatus {
  INITIATED = 'INITIATED',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PENDING = 'PENDING',
}

/**
 * App user entity
 */
export interface AppUser {
  user_id: string;
  name: string;
  role: UserRole;
  created_at: Date;
}

/**
 * Buyer entity
 */
export interface Buyer {
  buyer_id: string;
  user_id: string;
  company_name: string;
}

/**
 * Seller entity
 */
export interface Seller {
  seller_id: string;
  user_id: string;
  warehouse_address: string;
}

/**
 * Driver entity
 */
export interface Driver {
  driver_id: number; // Changed from string to number to match database
  user_id: string;
  vehicle_number: string;
  license_number: string;
  status: DriverStatus;
}

/**
 * Product entity
 */
export interface Product {
  product_id: string;
  seller_id: string;
  name: string;
  description: string;
  price: number;
}

/**
 * Inventory entity
 */
export interface Inventory {
  inventory_id: string;
  product_id: string;
  available_qty: number;
  reserved_qty: number;
  total_qty: number;
}

/**
 * Order entity
 */
export interface Order {
  order_id: number; // Changed from string to number to match database
  buyer_id: string;
  seller_id: string;
  status: OrderStatus;
  total_amount: number;
  delivery_address?: string;
  delivery_latitude?: number;
  delivery_longitude?: number;
  delivery_instructions?: string;
  payment_mode?: 'cod' | 'online';
  created_at: Date;
  updated_at: Date;
}

/**
 * Order item entity
 */
export interface OrderItem {
  order_item_id: string;
  order_id: number; // Changed from string to number to match database
  product_id: number; // Changed from string to number to match database
  quantity: number;
  price_per_unit: number;
}

/**
 * Shipment entity
 */
export interface Shipment {
  shipment_id: number; // Changed from string to number to match database SERIAL
  order_id: number; // Changed from string to number to match database
  driver_id: number; // Changed from string to number to match drivers table
  pickup_address: string;
  drop_address: string;
  pickup_lat: number;
  pickup_lng: number;
  drop_lat: number;
  drop_lng: number;
  status: ShipmentStatus;
  created_at: Date;
  updated_at: Date;
}

/**
 * Payment entity
 */
export interface Payment {
  payment_id: string;
  order_id: number; // Changed from string to number to match database
  amount: number;
  status: PaymentStatus;
  created_at: Date;
}

/**
 * OTP verification entity
 */
export interface OTPVerification {
  otp_id: string;
  shipment_id: number; // Changed from string to number to match database
  otp_code: string; // Changed from 'otp' to 'otp_code' to match actual database schema
  verified: boolean;
  verified_at?: Date; // Optional, auto-set when verified
}

/**
 * Buyer-Seller mapping entity
 */
export interface BuyerSellerMapping {
  mapping_id: string;
  buyer_id: string;
  seller_id: string;
  created_at: Date;
}
