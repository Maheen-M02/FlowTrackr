import { Response, NextFunction } from 'express';
import { InventoryService } from './inventory.service';
import { AuthenticatedRequest } from '../../types/api.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  createInventory = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { product_id, available_qty, reserved_qty = 0 } = req.body;

      if (!product_id || available_qty === undefined) {
        throw new AppError(400, 'product_id and available_qty are required');
      }

      logger.info('Creating inventory', { product_id, available_qty });

      const inventory = await this.inventoryService.createInventory(
        String(product_id),
        available_qty,
        reserved_qty
      );

      res.status(201).json({
        success: true,
        data: inventory,
      });
    } catch (error) {
      next(error);
    }
  };

  getInventoryByProductId = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { productId } = req.params;

      logger.info('Getting inventory', { productId });

      const inventory = await this.inventoryService.getInventoryByProductId(productId);

      if (!inventory) {
        throw new AppError(404, 'Inventory not found for this product');
      }

      res.status(200).json({
        success: true,
        data: inventory,
      });
    } catch (error) {
      next(error);
    }
  };

  updateInventory = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { productId } = req.params;
      const { availableQty } = req.body;

      if (availableQty === undefined) {
        throw new AppError(400, 'availableQty is required');
      }

      logger.info('Updating inventory', { productId, availableQty });

      const inventory = await this.inventoryService.updateInventory(
        productId,
        availableQty
      );

      res.status(200).json({
        success: true,
        data: inventory,
      });
    } catch (error) {
      next(error);
    }
  };
}
