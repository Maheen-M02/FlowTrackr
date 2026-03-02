/**
 * API Validation Schemas
 * 
 * Zod schemas for validating API endpoint requests.
 * These schemas are used with the validation middleware to ensure
 * all incoming requests meet the required format and constraints.
 * 
 * Requirements: 9.8, 9.9, 9.10
 */

import { z } from 'zod';

/**
 * Email validation schema
 * Validates standard email format with @ and domain
 * 
 * Requirement: 9.9
 */
export const emailSchema = z
  .string()
  .email('Invalid email format')
  .min(5, 'Email must be at least 5 characters')
  .max(255, 'Email must not exceed 255 characters');

/**
 * Phone number validation schema
 * Validates phone numbers in various formats
 * Accepts: +1234567890, 123-456-7890, (123) 456-7890, etc.
 * 
 * Requirement: 9.10
 */
export const phoneNumberSchema = z
  .string()
  .regex(
    /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
    'Invalid phone number format'
  )
  .min(10, 'Phone number must be at least 10 characters')
  .max(20, 'Phone number must not exceed 20 characters');

/**
 * UUID validation schema
 * Validates UUID v4 format
 */
export const uuidSchema = z.string().uuid('Invalid UUID format');

/**
 * Order item schema
 * Validates individual items in an order
 */
export const orderItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z
    .number()
    .int('Quantity must be an integer')
    .positive('Quantity must be positive')
    .max(10000, 'Quantity cannot exceed 10000'),
  pricePerUnit: z
    .number()
    .positive('Price must be positive')
    .max(1000000, 'Price cannot exceed 1,000,000')
});

/**
 * Create Order Request Schema
 * Validates the request body for creating a new order
 * 
 * POST /api/v1/orders
 * 
 * Requirement: 9.8
 */
export const createOrderSchema = z.object({
  sellerId: uuidSchema,
  items: z
    .array(orderItemSchema)
    .min(1, 'At least one item is required')
    .max(100, 'Cannot exceed 100 items per order')
});

/**
 * Confirm Order Request Schema
 * No fields required - shipment is auto-created with driver assignment
 * 
 * POST /api/v1/orders/:id/confirm
 * 
 * Requirement: 9.8
 */
export const confirmOrderSchema = z.object({});

/**
 * Reject Order Request Schema
 * Validates the request body for rejecting an order
 * 
 * POST /api/v1/orders/:id/reject
 * 
 * Requirement: 9.8
 */
export const rejectOrderSchema = z.object({
  reason: z
    .string()
    .min(10, 'Rejection reason must be at least 10 characters')
    .max(500, 'Rejection reason must not exceed 500 characters')
    .optional()
});

/**
 * Update Shipment Status Request Schema
 * Validates the request body for updating shipment status
 * 
 * PATCH /api/v1/shipments/:id/status
 * 
 * Requirement: 9.8
 */
export const updateShipmentStatusSchema = z.object({
  status: z.enum(
    ['ACCEPTED', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED'],
    {
      errorMap: () => ({
        message: 'Status must be one of: ACCEPTED, IN_TRANSIT, DELIVERED, COMPLETED'
      })
    }
  ),
  otp: z
    .string()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^\d{6}$/, 'OTP must contain only digits')
    .optional()
});

/**
 * Verify OTP Request Schema
 * Validates the request body for OTP verification
 * 
 * POST /api/v1/shipments/:id/verify-otp
 * 
 * Requirement: 9.8
 */
export const verifyOTPSchema = z.object({
  otp: z
    .string()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^\d{6}$/, 'OTP must contain only digits')
});

/**
 * User Registration Schema
 * Validates user registration requests
 * 
 * POST /api/v1/auth/register
 * 
 * Requirements: 9.8, 9.9, 9.10
 */
export const userRegistrationSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must not exceed 128 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters'),
  role: z.enum(['BUYER', 'SELLER', 'DRIVER'], {
    errorMap: () => ({
      message: 'Role must be one of: BUYER, SELLER, DRIVER'
    })
  }),
  phoneNumber: phoneNumberSchema.optional()
});

/**
 * User Profile Update Schema
 * Validates user profile update requests
 * 
 * PATCH /api/v1/users/me
 * 
 * Requirements: 9.8, 9.9, 9.10
 */
export const userProfileUpdateSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .optional(),
  phoneNumber: phoneNumberSchema.optional(),
  email: emailSchema.optional()
});

/**
 * UUID Parameter Schema
 * Validates UUID route parameters
 * 
 * Used for routes like: /api/v1/orders/:id
 */
export const uuidParamSchema = z.object({
  id: uuidSchema
});

/**
 * Pagination Query Schema
 * Validates pagination query parameters
 * 
 * Used for list endpoints with pagination
 */
export const paginationQuerySchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a positive integer')
    .transform(Number)
    .refine((n) => n > 0, 'Page must be greater than 0')
    .optional()
    .default('1'),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a positive integer')
    .transform(Number)
    .refine((n) => n > 0 && n <= 100, 'Limit must be between 1 and 100')
    .optional()
    .default('10')
});

/**
 * Driver Status Update Schema
 * Validates driver status update requests
 * 
 * PATCH /api/v1/drivers/me/status
 */
export const driverStatusUpdateSchema = z.object({
  status: z.enum(['AVAILABLE', 'OFFLINE'], {
    errorMap: () => ({
      message: 'Status must be one of: AVAILABLE, OFFLINE'
    })
  })
});

/**
 * Inventory Update Schema
 * Validates inventory update requests
 * 
 * PATCH /api/v1/inventory/:productId
 */
export const updateInventorySchema = z.object({
  availableQty: z
    .number()
    .int('Quantity must be an integer')
    .nonnegative('Quantity cannot be negative')
    .max(1000000, 'Quantity cannot exceed 1,000,000')
    .optional(),
  reservedQty: z
    .number()
    .int('Quantity must be an integer')
    .nonnegative('Quantity cannot be negative')
    .max(1000000, 'Quantity cannot exceed 1,000,000')
    .optional()
}).refine(
  (data) => data.availableQty !== undefined || data.reservedQty !== undefined,
  {
    message: 'At least one of availableQty or reservedQty must be provided'
  }
);

/**
 * Buyer-Seller Mapping Schema
 * Validates buyer-seller mapping creation requests
 * 
 * POST /api/v1/admin/buyer-seller-mappings
 */
export const createBuyerSellerMappingSchema = z.object({
  buyerId: uuidSchema,
  sellerId: uuidSchema
});


/**
 * User registration schema
 * Validates user registration requests with role-specific fields
 */
export const registerSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password must not exceed 100 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters'),
  role: z.enum(['BUYER', 'SELLER', 'DRIVER', 'ADMIN'], {
    errorMap: () => ({ message: 'Invalid role' }),
  }),
  // Optional role-specific fields
  companyName: z.string().min(2).max(200).optional(),
  warehouseAddress: z.string().min(5).max(500).optional(),
  vehicleNumber: z.string().min(3).max(20).optional(),
  licenseNumber: z.string().min(5).max(50).optional(),
});

/**
 * Login schema
 * Validates user login requests
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

/**
 * Create product schema
 * Validates product creation requests
 */
export const createProductSchema = z.object({
  name: z
    .string()
    .min(2, 'Product name must be at least 2 characters')
    .max(200, 'Product name must not exceed 200 characters'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must not exceed 1000 characters')
    .optional(), // Make optional since DB doesn't have this column yet
  price: z
    .number()
    .positive('Price must be greater than 0')
    .max(1000000, 'Price must not exceed 1,000,000'),
});

/**
 * Update product schema
 * Validates product update requests (all fields optional)
 */
export const updateProductSchema = z.object({
  name: z
    .string()
    .min(2, 'Product name must be at least 2 characters')
    .max(200, 'Product name must not exceed 200 characters')
    .optional(),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must not exceed 1000 characters')
    .optional(),
  price: z
    .number()
    .positive('Price must be greater than 0')
    .max(1000000, 'Price must not exceed 1,000,000')
    .optional(),
});
