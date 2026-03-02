# API Validation Schemas

This directory contains Zod validation schemas for all API endpoints in the MSME Smart Logistics Platform backend.

## Overview

The validation schemas ensure that all incoming API requests meet the required format and constraints before being processed by controllers and services. They are used with the validation middleware to provide consistent, type-safe input validation.

## Requirements

- **9.8**: Input validation using Zod schemas
- **9.9**: Email format validation
- **9.10**: Phone number format validation

## Usage

Import schemas and use them with the validation middleware:

```typescript
import { createOrderSchema, validate } from '@/validators';
import { orderController } from '@/modules/orders';

router.post('/orders', validate(createOrderSchema), orderController.create);
```

For multiple validation targets (body, params, query):

```typescript
import { uuidParamSchema, updateShipmentStatusSchema, validateMultiple } from '@/validators';

router.patch(
  '/shipments/:id/status',
  validateMultiple({
    params: uuidParamSchema,
    body: updateShipmentStatusSchema
  }),
  shipmentController.updateStatus
);
```

## Available Schemas

### Core Validation Schemas

#### `emailSchema`
Validates email addresses with standard format requirements.
- Must contain @ and domain
- Length: 5-255 characters
- **Requirement**: 9.9

#### `phoneNumberSchema`
Validates phone numbers in various international formats.
- Accepts: +1234567890, 123-456-7890, (123) 456-7890
- Length: 10-20 characters
- **Requirement**: 9.10

#### `uuidSchema`
Validates UUID v4 format for entity identifiers.

### Order Schemas

#### `createOrderSchema`
Validates order creation requests.

**Fields:**
- `sellerId`: UUID of the seller
- `items`: Array of order items (1-100 items)
  - `productId`: UUID of the product
  - `quantity`: Positive integer (1-10,000)
  - `pricePerUnit`: Positive number (max 1,000,000)

**Endpoint**: `POST /api/v1/orders`

**Example:**
```json
{
  "sellerId": "123e4567-e89b-12d3-a456-426614174000",
  "items": [
    {
      "productId": "123e4567-e89b-12d3-a456-426614174001",
      "quantity": 5,
      "pricePerUnit": 99.99
    }
  ]
}
```

#### `confirmOrderSchema`
Validates order confirmation requests.

**Fields:**
- `driverId`: UUID of the assigned driver
- `pickupAddress`: Pickup location (10-500 characters)
- `dropAddress`: Delivery location (10-500 characters)
- `pickupLat`: Pickup latitude (-90 to 90)
- `pickupLng`: Pickup longitude (-180 to 180)
- `dropLat`: Delivery latitude (-90 to 90)
- `dropLng`: Delivery longitude (-180 to 180)

**Endpoint**: `POST /api/v1/orders/:id/confirm`

#### `rejectOrderSchema`
Validates order rejection requests.

**Fields:**
- `reason`: Optional rejection reason (10-500 characters)

**Endpoint**: `POST /api/v1/orders/:id/reject`

### Shipment Schemas

#### `updateShipmentStatusSchema`
Validates shipment status update requests.

**Fields:**
- `status`: One of: ACCEPTED, IN_TRANSIT, DELIVERED, COMPLETED
- `otp`: Optional 6-digit numeric OTP (required for COMPLETED status)

**Endpoint**: `PATCH /api/v1/shipments/:id/status`

**Example:**
```json
{
  "status": "COMPLETED",
  "otp": "123456"
}
```

#### `verifyOTPSchema`
Validates OTP verification requests.

**Fields:**
- `otp`: 6-digit numeric OTP

**Endpoint**: `POST /api/v1/shipments/:id/verify-otp`

### User Schemas

#### `userRegistrationSchema`
Validates user registration requests.

**Fields:**
- `email`: Valid email address
- `password`: Strong password (8-128 characters, must contain uppercase, lowercase, and number)
- `name`: User's full name (2-100 characters)
- `role`: One of: BUYER, SELLER, DRIVER
- `phoneNumber`: Optional phone number

**Endpoint**: `POST /api/v1/auth/register`

**Requirements**: 9.8, 9.9, 9.10

#### `userProfileUpdateSchema`
Validates user profile update requests.

**Fields (all optional):**
- `name`: User's full name (2-100 characters)
- `phoneNumber`: Phone number
- `email`: Email address

**Endpoint**: `PATCH /api/v1/users/me`

**Requirements**: 9.8, 9.9, 9.10

### Driver Schemas

#### `driverStatusUpdateSchema`
Validates driver status update requests.

**Fields:**
- `status`: One of: AVAILABLE, OFFLINE

**Endpoint**: `PATCH /api/v1/drivers/me/status`

### Product Schemas

#### `createProductSchema`
Validates product creation requests.

**Fields:**
- `name`: Product name (3-200 characters)
- `description`: Product description (10-2000 characters)
- `price`: Product price (positive, max 1,000,000)
- `initialStock`: Initial stock quantity (non-negative integer, max 1,000,000)

**Endpoint**: `POST /api/v1/products`

### Inventory Schemas

#### `updateInventorySchema`
Validates inventory update requests.

**Fields (at least one required):**
- `availableQty`: Available quantity (non-negative integer, max 1,000,000)
- `reservedQty`: Reserved quantity (non-negative integer, max 1,000,000)

**Endpoint**: `PATCH /api/v1/inventory/:productId`

### Admin Schemas

#### `createBuyerSellerMappingSchema`
Validates buyer-seller mapping creation requests.

**Fields:**
- `buyerId`: UUID of the buyer
- `sellerId`: UUID of the seller

**Endpoint**: `POST /api/v1/admin/buyer-seller-mappings`

### Utility Schemas

#### `uuidParamSchema`
Validates UUID route parameters.

**Fields:**
- `id`: UUID parameter

**Usage**: For routes like `/api/v1/orders/:id`

#### `paginationQuerySchema`
Validates pagination query parameters.

**Fields:**
- `page`: Page number (positive integer, default: 1)
- `limit`: Items per page (1-100, default: 10)

**Usage**: For list endpoints with pagination

## Validation Error Format

When validation fails, the API returns a 400 Bad Request response with the following format:

```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "items.0.quantity",
      "message": "Quantity must be positive"
    },
    {
      "field": "sellerId",
      "message": "Invalid UUID format"
    }
  ]
}
```

## Testing

All schemas have comprehensive unit tests in `__tests__/api.schemas.test.ts`. Run tests with:

```bash
npm test -- validators/__tests__/api.schemas.test.ts
```

## Adding New Schemas

When adding new schemas:

1. Define the schema in `api.schemas.ts`
2. Export it from `index.ts`
3. Add unit tests in `__tests__/api.schemas.test.ts`
4. Document the schema in this README
5. Reference the relevant requirements

## Best Practices

1. **Be Specific**: Use precise validation rules (min/max lengths, regex patterns)
2. **Provide Clear Messages**: Include helpful error messages for validation failures
3. **Use Composition**: Reuse common schemas (emailSchema, uuidSchema) in larger schemas
4. **Test Thoroughly**: Test both valid and invalid inputs, including edge cases
5. **Document Requirements**: Always reference the requirement numbers the schema validates

## Related Files

- `src/middleware/validation.middleware.ts` - Validation middleware implementation
- `src/types/api.types.ts` - TypeScript types for API requests/responses
- `.kiro/specs/msme-logistics-backend/requirements.md` - Requirements document

