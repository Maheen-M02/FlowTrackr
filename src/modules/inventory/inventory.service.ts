import { InventoryRepository } from './inventory.repository';
import { OrderItem, Inventory } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

export class InventoryService {
  constructor(private inventoryRepository: InventoryRepository) {}

  async checkAvailability(productId: string, quantity: number): Promise<boolean> {
    try {
      if (quantity <= 0) {
        throw new AppError(400, 'Quantity must be positive');
      }
      logger.info('Checking inventory availability', { productId, quantity });
      const isAvailable = await this.inventoryRepository.checkAvailability(productId, quantity);
      logger.info('Inventory availability check completed', { productId, quantity, isAvailable });
      return isAvailable;
    } catch (error) {
      logger.error('Error checking inventory availability', {
        productId,
        quantity,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async reserveInventory(items: OrderItem[]): Promise<void> {
    try {
      if (!items || items.length === 0) {
        throw new AppError(400, 'Items array cannot be empty');
      }
      logger.info('Reserving inventory for order items', { itemCount: items.length });
      for (const item of items) {
        if (item.quantity <= 0) {
          throw new AppError(400, 'Quantity must be positive for product ' + item.product_id);
        }
      }
      for (const item of items) {
        await this.inventoryRepository.reserveInventory(String(item.product_id), item.quantity);
      }
      logger.info('Inventory reserved successfully for all items', { itemCount: items.length });
    } catch (error) {
      logger.error('Error reserving inventory', {
        itemCount: items?.length || 0,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async releaseInventory(items: OrderItem[]): Promise<void> {
    try {
      if (!items || items.length === 0) {
        throw new AppError(400, 'Items array cannot be empty');
      }
      logger.info('Releasing inventory for order items', { itemCount: items.length });
      for (const item of items) {
        if (item.quantity <= 0) {
          throw new AppError(400, 'Quantity must be positive for product ' + item.product_id);
        }
      }
      for (const item of items) {
        await this.inventoryRepository.releaseInventory(String(item.product_id), item.quantity);
      }
      logger.info('Inventory released successfully for all items', { itemCount: items.length });
    } catch (error) {
      logger.error('Error releasing inventory', {
        itemCount: items?.length || 0,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async deductInventory(items: OrderItem[]): Promise<void> {
    try {
      if (!items || items.length === 0) {
        throw new AppError(400, 'Items array cannot be empty');
      }
      logger.info('Deducting inventory for order items', { itemCount: items.length });
      for (const item of items) {
        if (item.quantity <= 0) {
          throw new AppError(400, 'Quantity must be positive for product ' + item.product_id);
        }
      }
      for (const item of items) {
        await this.inventoryRepository.deductInventory(String(item.product_id), item.quantity);
      }
      logger.info('Inventory deducted successfully for all items', { itemCount: items.length });
    } catch (error) {
      logger.error('Error deducting inventory', {
        itemCount: items?.length || 0,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async getInventory(productId: string): Promise<Inventory | null> {
    try {
      logger.info('Getting inventory for product', { productId });
      const inventory = await this.inventoryRepository.getInventory(productId);
      logger.info('Inventory retrieved successfully', { productId, found: inventory !== null });
      return inventory;
    } catch (error) {
      logger.error('Error getting inventory', {
        productId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async createInventory(productId: string, availableQty: number, reservedQty: number = 0): Promise<Inventory> {
    try {
      logger.info('Creating inventory', { productId, availableQty, reservedQty });
      const inventory = await this.inventoryRepository.createInventory(productId, availableQty, reservedQty);
      logger.info('Inventory created successfully', { productId });
      return inventory;
    } catch (error) {
      logger.error('Error creating inventory', {
        productId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  async getInventoryByProductId(productId: string): Promise<Inventory | null> {
    return this.getInventory(productId);
  }

  async updateInventory(productId: string, availableQty: number): Promise<Inventory> {
    try {
      logger.info('Updating inventory', { productId, availableQty });
      const inventory = await this.inventoryRepository.updateInventory(productId, availableQty);
      logger.info('Inventory updated successfully', { productId });
      return inventory;
    } catch (error) {
      logger.error('Error updating inventory', {
        productId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
