import { Request, Response, NextFunction } from 'express';
import { ProductsService } from './products.service';
import { AuthRequest } from '../../types/common.types';

export class ProductsController {
  private service: ProductsService;

  constructor() {
    this.service = new ProductsService();
  }

  /**
   * GET /api/v1/products
   * List products (filtered by user role)
   */
  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { userId, role } = authReq.user!;

      const products = await this.service.list(userId, role);

      res.status(200).json({
        success: true,
        data: products,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/v1/products/:id
   * Get product by ID
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { userId, role } = authReq.user!;
      const productId = parseInt(req.params.id, 10);

      if (isNaN(productId)) {
        res.status(400).json({
          success: false,
          error: 'Invalid product ID',
        });
        return;
      }

      const product = await this.service.getById(productId, userId, role);

      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/v1/products
   * Create a new product (Seller only)
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { userId } = authReq.user!;

      const product = await this.service.create(userId, req.body);

      res.status(201).json({
        success: true,
        data: product,
        message: 'Product created successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/v1/products/:id
   * Update a product (Seller only, own products)
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { userId } = authReq.user!;
      const productId = parseInt(req.params.id, 10);

      if (isNaN(productId)) {
        res.status(400).json({
          success: false,
          error: 'Invalid product ID',
        });
        return;
      }

      const product = await this.service.update(productId, userId, req.body);

      res.status(200).json({
        success: true,
        data: product,
        message: 'Product updated successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /api/v1/products/:id
   * Delete a product (Seller only, own products)
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as AuthRequest;
      const { userId } = authReq.user!;
      const productId = parseInt(req.params.id, 10);

      if (isNaN(productId)) {
        res.status(400).json({
          success: false,
          error: 'Invalid product ID',
        });
        return;
      }

      await this.service.delete(productId, userId);

      res.status(200).json({
        success: true,
        message: 'Product deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
}
