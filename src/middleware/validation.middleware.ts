/**
 * Validation Middleware
 * 
 * Provides request validation using Zod schemas.
 * Validates request body, query parameters, and route parameters.
 * Returns 400 Bad Request with detailed field-level errors on validation failure.
 * 
 * Requirements: 9.1, 9.2
 */

import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

/**
 * Validation target type
 */
export type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Validation error detail
 */
interface ValidationErrorDetail {
  field: string;
  message: string;
}

/**
 * Creates a validation middleware for the specified Zod schema
 * 
 * @param schema - Zod schema to validate against
 * @param target - Which part of the request to validate (body, query, or params)
 * @returns Express middleware function
 * 
 * @example
 * ```typescript
 * const createOrderSchema = z.object({
 *   sellerId: z.string().uuid(),
 *   items: z.array(z.object({
 *     productId: z.string().uuid(),
 *     quantity: z.number().int().positive()
 *   }))
 * });
 * 
 * router.post('/orders', validate(createOrderSchema), orderController.create);
 * ```
 */
export function validate(
  schema: ZodSchema,
  target: ValidationTarget = 'body'
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Get the data to validate based on target
      const dataToValidate = req[target];

      // Validate the data against the schema
      schema.parse(dataToValidate);

      // If validation passes, continue to next middleware
      next();
    } catch (error) {
      // Handle Zod validation errors
      if (error instanceof ZodError) {
        // Extract field-level error details
        const errors: ValidationErrorDetail[] = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message
        }));

        // Return 400 Bad Request with detailed validation errors
        res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors
        });
        return;
      }

      // For unexpected errors, pass to error handler
      next(error);
    }
  };
}

/**
 * Validates multiple targets (body, query, params) with different schemas
 * 
 * @param schemas - Object mapping targets to their schemas
 * @returns Express middleware function
 * 
 * @example
 * ```typescript
 * router.patch('/orders/:id', validateMultiple({
 *   params: z.object({ id: z.string().uuid() }),
 *   body: z.object({ status: z.enum(['CONFIRMED', 'REJECTED']) })
 * }), orderController.update);
 * ```
 */
export function validateMultiple(schemas: Partial<Record<ValidationTarget, ZodSchema>>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const allErrors: ValidationErrorDetail[] = [];

      // Validate each target that has a schema
      for (const [target, schema] of Object.entries(schemas)) {
        if (schema) {
          try {
            schema.parse(req[target as ValidationTarget]);
          } catch (error) {
            if (error instanceof ZodError) {
              const errors = error.errors.map((err) => ({
                field: `${target}.${err.path.join('.')}`,
                message: err.message
              }));
              allErrors.push(...errors);
            }
          }
        }
      }

      // If there are any validation errors, return 400
      if (allErrors.length > 0) {
        res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: allErrors
        });
        return;
      }

      // If all validations pass, continue
      next();
    } catch (error) {
      // For unexpected errors, pass to error handler
      next(error);
    }
  };
}
