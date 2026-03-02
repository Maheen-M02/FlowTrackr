/**
 * Validators Module
 * 
 * Central export point for all validation schemas.
 * Import schemas from this module to use with validation middleware.
 * 
 * @example
 * ```typescript
 * import { createOrderSchema, validate } from '@/validators';
 * 
 * router.post('/orders', validate(createOrderSchema), orderController.create);
 * ```
 */

export * from './api.schemas';

