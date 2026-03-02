/**
 * API Schemas Unit Tests
 * 
 * Tests for Zod validation schemas to ensure they correctly validate
 * and reject various input formats.
 */

import {
  emailSchema,
  phoneNumberSchema,
  createOrderSchema,
  confirmOrderSchema,
  rejectOrderSchema,
  updateShipmentStatusSchema,
  verifyOTPSchema,
  userRegistrationSchema,
  userProfileUpdateSchema,
  uuidParamSchema,
  paginationQuerySchema,
  driverStatusUpdateSchema,
  createProductSchema,
  updateInventorySchema,
  createBuyerSellerMappingSchema
} from '../api.schemas';

describe('Email Schema', () => {
  it('should accept valid email addresses', () => {
    expect(() => emailSchema.parse('user@example.com')).not.toThrow();
    expect(() => emailSchema.parse('test.user+tag@domain.co.uk')).not.toThrow();
  });

  it('should reject invalid email addresses', () => {
    expect(() => emailSchema.parse('invalid')).toThrow();
    expect(() => emailSchema.parse('missing@domain')).toThrow();
    expect(() => emailSchema.parse('@nodomain.com')).toThrow();
    expect(() => emailSchema.parse('no@.com')).toThrow();
  });

  it('should reject emails that are too short or too long', () => {
    expect(() => emailSchema.parse('a@b')).toThrow();
    expect(() => emailSchema.parse('a'.repeat(250) + '@test.com')).toThrow();
  });
});

describe('Phone Number Schema', () => {
  it('should accept valid phone numbers', () => {
    expect(() => phoneNumberSchema.parse('+1234567890')).not.toThrow();
    expect(() => phoneNumberSchema.parse('123-456-7890')).not.toThrow();
    expect(() => phoneNumberSchema.parse('(123) 456-7890')).not.toThrow();
    expect(() => phoneNumberSchema.parse('1234567890')).not.toThrow();
  });

  it('should reject invalid phone numbers', () => {
    expect(() => phoneNumberSchema.parse('123')).toThrow();
    expect(() => phoneNumberSchema.parse('abc-def-ghij')).toThrow();
    expect(() => phoneNumberSchema.parse('12345678901234567890123')).toThrow();
  });
});

describe('Create Order Schema', () => {
  const validOrderData = {
    sellerId: '123e4567-e89b-12d3-a456-426614174000',
    items: [
      {
        productId: '123e4567-e89b-12d3-a456-426614174001',
        quantity: 5,
        pricePerUnit: 99.99
      }
    ]
  };

  it('should accept valid order data', () => {
    expect(() => createOrderSchema.parse(validOrderData)).not.toThrow();
  });

  it('should reject order with invalid sellerId', () => {
    const invalidData = { ...validOrderData, sellerId: 'not-a-uuid' };
    expect(() => createOrderSchema.parse(invalidData)).toThrow();
  });

  it('should reject order with empty items array', () => {
    const invalidData = { ...validOrderData, items: [] };
    expect(() => createOrderSchema.parse(invalidData)).toThrow();
  });

  it('should reject order with too many items', () => {
    const invalidData = {
      ...validOrderData,
      items: Array(101).fill(validOrderData.items[0])
    };
    expect(() => createOrderSchema.parse(invalidData)).toThrow();
  });

  it('should reject order items with invalid quantity', () => {
    const invalidData = {
      ...validOrderData,
      items: [{ ...validOrderData.items[0], quantity: -1 }]
    };
    expect(() => createOrderSchema.parse(invalidData)).toThrow();
  });

  it('should reject order items with invalid price', () => {
    const invalidData = {
      ...validOrderData,
      items: [{ ...validOrderData.items[0], pricePerUnit: 0 }]
    };
    expect(() => createOrderSchema.parse(invalidData)).toThrow();
  });
});

describe('Confirm Order Schema', () => {
  const validConfirmData = {
    driverId: '123e4567-e89b-12d3-a456-426614174000',
    pickupAddress: '123 Main St, City, State 12345',
    dropAddress: '456 Oak Ave, Town, State 67890',
    pickupLat: 40.7128,
    pickupLng: -74.0060,
    dropLat: 34.0522,
    dropLng: -118.2437
  };

  it('should accept valid confirmation data', () => {
    expect(() => confirmOrderSchema.parse(validConfirmData)).not.toThrow();
  });

  it('should reject invalid driverId', () => {
    const invalidData = { ...validConfirmData, driverId: 'not-a-uuid' };
    expect(() => confirmOrderSchema.parse(invalidData)).toThrow();
  });

  it('should reject short addresses', () => {
    const invalidData = { ...validConfirmData, pickupAddress: 'Short' };
    expect(() => confirmOrderSchema.parse(invalidData)).toThrow();
  });

  it('should reject invalid latitude', () => {
    const invalidData = { ...validConfirmData, pickupLat: 100 };
    expect(() => confirmOrderSchema.parse(invalidData)).toThrow();
  });

  it('should reject invalid longitude', () => {
    const invalidData = { ...validConfirmData, dropLng: 200 };
    expect(() => confirmOrderSchema.parse(invalidData)).toThrow();
  });
});

describe('Reject Order Schema', () => {
  it('should accept valid rejection data', () => {
    const validData = { reason: 'Out of stock for requested items' };
    expect(() => rejectOrderSchema.parse(validData)).not.toThrow();
  });

  it('should accept empty object (reason is optional)', () => {
    expect(() => rejectOrderSchema.parse({})).not.toThrow();
  });


  it('should reject reason that is too short', () => {
    const invalidData = { reason: 'Short' };
    expect(() => rejectOrderSchema.parse(invalidData)).toThrow();
  });

  it('should reject reason that is too long', () => {
    const invalidData = { reason: 'a'.repeat(501) };
    expect(() => rejectOrderSchema.parse(invalidData)).toThrow();
  });
});

describe('Update Shipment Status Schema', () => {
  it('should accept valid status updates', () => {
    expect(() => updateShipmentStatusSchema.parse({ status: 'ACCEPTED' })).not.toThrow();
    expect(() => updateShipmentStatusSchema.parse({ status: 'IN_TRANSIT' })).not.toThrow();
    expect(() => updateShipmentStatusSchema.parse({ status: 'DELIVERED' })).not.toThrow();
    expect(() => updateShipmentStatusSchema.parse({ status: 'COMPLETED' })).not.toThrow();
  });

  it('should accept status with valid OTP', () => {
    const validData = { status: 'COMPLETED', otp: '123456' };
    expect(() => updateShipmentStatusSchema.parse(validData)).not.toThrow();
  });

  it('should reject invalid status values', () => {
    expect(() => updateShipmentStatusSchema.parse({ status: 'CREATED' })).toThrow();
    expect(() => updateShipmentStatusSchema.parse({ status: 'INVALID' })).toThrow();
  });

  it('should reject invalid OTP format', () => {
    expect(() => updateShipmentStatusSchema.parse({ status: 'COMPLETED', otp: '12345' })).toThrow();
    expect(() => updateShipmentStatusSchema.parse({ status: 'COMPLETED', otp: '1234567' })).toThrow();
    expect(() => updateShipmentStatusSchema.parse({ status: 'COMPLETED', otp: 'abcdef' })).toThrow();
  });
});

describe('Verify OTP Schema', () => {
  it('should accept valid OTP', () => {
    expect(() => verifyOTPSchema.parse({ otp: '123456' })).not.toThrow();
    expect(() => verifyOTPSchema.parse({ otp: '000000' })).not.toThrow();
    expect(() => verifyOTPSchema.parse({ otp: '999999' })).not.toThrow();
  });

  it('should reject invalid OTP length', () => {
    expect(() => verifyOTPSchema.parse({ otp: '12345' })).toThrow();
    expect(() => verifyOTPSchema.parse({ otp: '1234567' })).toThrow();
  });

  it('should reject non-numeric OTP', () => {
    expect(() => verifyOTPSchema.parse({ otp: 'abcdef' })).toThrow();
    expect(() => verifyOTPSchema.parse({ otp: '12345a' })).toThrow();
  });
});

describe('User Registration Schema', () => {
  const validRegistrationData = {
    email: 'user@example.com',
    password: 'SecurePass123',
    name: 'John Doe',
    role: 'BUYER' as const
  };

  it('should accept valid registration data', () => {
    expect(() => userRegistrationSchema.parse(validRegistrationData)).not.toThrow();
  });

  it('should accept registration with phone number', () => {
    const dataWithPhone = { ...validRegistrationData, phoneNumber: '+1234567890' };
    expect(() => userRegistrationSchema.parse(dataWithPhone)).not.toThrow();
  });

  it('should reject invalid email', () => {
    const invalidData = { ...validRegistrationData, email: 'invalid-email' };
    expect(() => userRegistrationSchema.parse(invalidData)).toThrow();
  });

  it('should reject weak password', () => {
    const invalidData = { ...validRegistrationData, password: 'weak' };
    expect(() => userRegistrationSchema.parse(invalidData)).toThrow();
  });

  it('should reject password without uppercase', () => {
    const invalidData = { ...validRegistrationData, password: 'lowercase123' };
    expect(() => userRegistrationSchema.parse(invalidData)).toThrow();
  });

  it('should reject password without lowercase', () => {
    const invalidData = { ...validRegistrationData, password: 'UPPERCASE123' };
    expect(() => userRegistrationSchema.parse(invalidData)).toThrow();
  });

  it('should reject password without number', () => {
    const invalidData = { ...validRegistrationData, password: 'NoNumbers' };
    expect(() => userRegistrationSchema.parse(invalidData)).toThrow();
  });

  it('should reject invalid role', () => {
    const invalidData = { ...validRegistrationData, role: 'ADMIN' };
    expect(() => userRegistrationSchema.parse(invalidData)).toThrow();
  });

  it('should reject short name', () => {
    const invalidData = { ...validRegistrationData, name: 'A' };
    expect(() => userRegistrationSchema.parse(invalidData)).toThrow();
  });
});

describe('User Profile Update Schema', () => {
  it('should accept valid profile updates', () => {
    expect(() => userProfileUpdateSchema.parse({ name: 'New Name' })).not.toThrow();
    expect(() => userProfileUpdateSchema.parse({ phoneNumber: '+1234567890' })).not.toThrow();
    expect(() => userProfileUpdateSchema.parse({ email: 'new@example.com' })).not.toThrow();
  });

  it('should accept empty object (all fields optional)', () => {
    expect(() => userProfileUpdateSchema.parse({})).not.toThrow();
  });

  it('should reject invalid email', () => {
    expect(() => userProfileUpdateSchema.parse({ email: 'invalid' })).toThrow();
  });

  it('should reject invalid phone number', () => {
    expect(() => userProfileUpdateSchema.parse({ phoneNumber: '123' })).toThrow();
  });

  it('should reject short name', () => {
    expect(() => userProfileUpdateSchema.parse({ name: 'A' })).toThrow();
  });
});

describe('UUID Parameter Schema', () => {
  it('should accept valid UUID', () => {
    const validData = { id: '123e4567-e89b-12d3-a456-426614174000' };
    expect(() => uuidParamSchema.parse(validData)).not.toThrow();
  });

  it('should reject invalid UUID', () => {
    expect(() => uuidParamSchema.parse({ id: 'not-a-uuid' })).toThrow();
    expect(() => uuidParamSchema.parse({ id: '12345' })).toThrow();
  });
});

describe('Pagination Query Schema', () => {
  it('should accept valid pagination parameters', () => {
    const result = paginationQuerySchema.parse({ page: '1', limit: '10' });
    expect(result.page).toBe(1);
    expect(result.limit).toBe(10);
  });

  it('should use default values when not provided', () => {
    const result = paginationQuerySchema.parse({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(10);
  });

  it('should transform string to number', () => {
    const result = paginationQuerySchema.parse({ page: '5', limit: '25' });
    expect(typeof result.page).toBe('number');
    expect(typeof result.limit).toBe('number');
  });

  it('should reject invalid page number', () => {
    expect(() => paginationQuerySchema.parse({ page: '0' })).toThrow();
    expect(() => paginationQuerySchema.parse({ page: '-1' })).toThrow();
    expect(() => paginationQuerySchema.parse({ page: 'abc' })).toThrow();
  });

  it('should reject invalid limit', () => {
    expect(() => paginationQuerySchema.parse({ limit: '0' })).toThrow();
    expect(() => paginationQuerySchema.parse({ limit: '101' })).toThrow();
  });
});

describe('Driver Status Update Schema', () => {
  it('should accept valid status values', () => {
    expect(() => driverStatusUpdateSchema.parse({ status: 'AVAILABLE' })).not.toThrow();
    expect(() => driverStatusUpdateSchema.parse({ status: 'OFFLINE' })).not.toThrow();
  });

  it('should reject invalid status values', () => {
    expect(() => driverStatusUpdateSchema.parse({ status: 'BUSY' })).toThrow();
    expect(() => driverStatusUpdateSchema.parse({ status: 'INVALID' })).toThrow();
  });
});

describe('Create Product Schema', () => {
  const validProductData = {
    name: 'Test Product',
    description: 'This is a test product description',
    price: 99.99,
    initialStock: 100
  };

  it('should accept valid product data', () => {
    expect(() => createProductSchema.parse(validProductData)).not.toThrow();
  });

  it('should reject short product name', () => {
    const invalidData = { ...validProductData, name: 'AB' };
    expect(() => createProductSchema.parse(invalidData)).toThrow();
  });

  it('should reject short description', () => {
    const invalidData = { ...validProductData, description: 'Short' };
    expect(() => createProductSchema.parse(invalidData)).toThrow();
  });

  it('should reject invalid price', () => {
    const invalidData = { ...validProductData, price: 0 };
    expect(() => createProductSchema.parse(invalidData)).toThrow();
  });

  it('should reject negative stock', () => {
    const invalidData = { ...validProductData, initialStock: -1 };
    expect(() => createProductSchema.parse(invalidData)).toThrow();
  });
});

describe('Update Inventory Schema', () => {
  it('should accept valid inventory updates', () => {
    expect(() => updateInventorySchema.parse({ availableQty: 100 })).not.toThrow();
    expect(() => updateInventorySchema.parse({ reservedQty: 50 })).not.toThrow();
    expect(() => updateInventorySchema.parse({ availableQty: 100, reservedQty: 50 })).not.toThrow();
  });

  it('should reject empty object', () => {
    expect(() => updateInventorySchema.parse({})).toThrow();
  });

  it('should reject negative quantities', () => {
    expect(() => updateInventorySchema.parse({ availableQty: -1 })).toThrow();
    expect(() => updateInventorySchema.parse({ reservedQty: -1 })).toThrow();
  });

  it('should reject non-integer quantities', () => {
    expect(() => updateInventorySchema.parse({ availableQty: 10.5 })).toThrow();
  });
});

describe('Create Buyer-Seller Mapping Schema', () => {
  const validMappingData = {
    buyerId: '123e4567-e89b-12d3-a456-426614174000',
    sellerId: '123e4567-e89b-12d3-a456-426614174001'
  };

  it('should accept valid mapping data', () => {
    expect(() => createBuyerSellerMappingSchema.parse(validMappingData)).not.toThrow();
  });

  it('should reject invalid buyerId', () => {
    const invalidData = { ...validMappingData, buyerId: 'not-a-uuid' };
    expect(() => createBuyerSellerMappingSchema.parse(invalidData)).toThrow();
  });

  it('should reject invalid sellerId', () => {
    const invalidData = { ...validMappingData, sellerId: 'not-a-uuid' };
    expect(() => createBuyerSellerMappingSchema.parse(invalidData)).toThrow();
  });
});

