import { Router } from 'express';
import { ProductsController } from './products.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validation.middleware';
import { createProductSchema, updateProductSchema } from '../../validators/api.schemas';
import { UserRole } from '../../types/common.types';

const router = Router();
const controller = new ProductsController();

// All routes require authentication
router.use(authMiddleware);

// GET /api/v1/products - List products (all authenticated users)
router.get('/', controller.list);

// GET /api/v1/products/:id - Get product by ID (all authenticated users)
router.get('/:id', controller.getById);

// POST /api/v1/products - Create product (Seller only)
router.post(
  '/',
  requireRole(UserRole.SELLER),
  validate(createProductSchema),
  controller.create
);

// PATCH /api/v1/products/:id - Update product (Seller only)
router.patch(
  '/:id',
  requireRole(UserRole.SELLER),
  validate(updateProductSchema),
  controller.update
);

// DELETE /api/v1/products/:id - Delete product (Seller only)
router.delete('/:id', requireRole(UserRole.SELLER), controller.delete);

export default router;
