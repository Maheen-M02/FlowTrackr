import { BaseRepository } from '../../repositories/base.repository';
import { ISupabaseClient } from '../../config/supabase';
import { Inventory } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * Inventory repository for managing product inventory
 * Extends BaseRepository for common CRUD operations
 * Requirements: 11.8 - Use RPC functions for atomic inventory updates
 * Requirements: 17.5 - Atomic inventory operations
 */
export class InventoryRepository extends BaseRepository<Inventory> {
  constructor(client: ISupabaseClient) {
    super(client, 'inventory');
  }

  /**
   * Get inventory by product ID
   * Requirements: 11.8
   */
  async getInventory(productId: string): Promise<Inventory | null> {
    try {
      const sql = `
        SELECT 
          inventory_id,
          product_id,
          available_qty,
          reserved_qty,
          (available_qty + reserved_qty) as total_qty
        FROM inventory
        WHERE product_id = $1
        LIMIT 1
      `;
      
      return await this.client.queryOne<Inventory>(sql, [productId]);
    } catch (error) {
      logger.error('Error getting inventory by product ID', {
        productId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Check if sufficient inventory is available for a product
   * Requirements: 11.8, 17.5
   */
  async checkAvailability(productId: string, quantity: number): Promise<boolean> {
    try {
      const sql = `
        SELECT available_qty
        FROM inventory
        WHERE product_id = $1
        LIMIT 1
      `;
      
      const result = await this.client.queryOne<{ available_qty: number }>(sql, [productId]);
      
      if (!result) {
        return false;
      }
      
      return result.available_qty >= quantity;
    } catch (error) {
      logger.error('Error checking inventory availability', {
        productId,
        quantity,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Reserve inventory for an order (atomic operation via RPC)
   * Increments reserved_qty and decrements available_qty atomically
   * Requirements: 11.8, 17.2, 17.5
   */
  async reserveInventory(productId: string, quantity: number): Promise<void> {
    try {
      await this.client.rpc('reserve_inventory', {
        p_product_id: productId,
        p_quantity: quantity,
      });
      
      logger.info('Inventory reserved successfully', {
        productId,
        quantity,
      });
    } catch (error) {
      logger.error('Error reserving inventory', {
        productId,
        quantity,
        error: error instanceof Error ? error.message : String(error),
      });
      
      // Check if error is due to insufficient inventory
      if (error instanceof Error && error.message.includes('Insufficient inventory')) {
        throw new AppError(400, `Insufficient inventory for product ${productId}`);
      }
      
      throw error;
    }
  }

  /**
   * Release reserved inventory (atomic operation via RPC)
   * Decrements reserved_qty and increments available_qty atomically
   * Requirements: 11.8, 17.3, 17.5
   */
  async releaseInventory(productId: string, quantity: number): Promise<void> {
    try {
      await this.client.rpc('release_inventory', {
        p_product_id: productId,
        p_quantity: quantity,
      });
      
      logger.info('Inventory released successfully', {
        productId,
        quantity,
      });
    } catch (error) {
      logger.error('Error releasing inventory', {
        productId,
        quantity,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Deduct inventory after order completion (atomic operation via RPC)
   * Decrements both available_qty and reserved_qty atomically
   * Requirements: 11.8, 17.4, 17.5
   */
  async deductInventory(productId: string, quantity: number): Promise<void> {
    try {
      await this.client.rpc('deduct_inventory', {
        p_product_id: productId,
        p_quantity: quantity,
      });
      
      logger.info('Inventory deducted successfully', {
        productId,
        quantity,
      });
    } catch (error) {
      logger.error('Error deducting inventory', {
        productId,
        quantity,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get inventory for multiple products
   * Useful for batch operations
   */
  async getInventoryByProductIds(productIds: string[]): Promise<Inventory[]> {
    try {
      if (productIds.length === 0) {
        return [];
      }
      
      const placeholders = productIds.map((_, index) => `${index + 1}`).join(', ');
      const sql = `
        SELECT 
          inventory_id,
          product_id,
          available_qty,
          reserved_qty,
          (available_qty + reserved_qty) as total_qty
        FROM inventory
        WHERE product_id IN (${placeholders})
      `;
      
      return await this.client.query<Inventory>(sql, productIds);
    } catch (error) {
      logger.error('Error getting inventory by product IDs', {
        productIds,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Create inventory for a product
   */
  async createInventory(productId: string, availableQty: number, reservedQty: number = 0): Promise<Inventory> {
    try {
      const supabase = this.client.getClient();
      
      const { data, error } = await supabase
        .from('inventory')
        .insert({
          product_id: parseInt(productId),
          available_qty: availableQty,
          reserved_qty: reservedQty
        })
        .select()
        .single();
      
      if (error) {
        logger.error('Supabase error creating inventory', { error });
        throw new AppError(500, `Failed to create inventory: ${error.message}`);
      }
      
      if (!data) {
        throw new AppError(500, 'Failed to create inventory');
      }
      
      logger.info('Inventory created successfully', { productId, availableQty });
      return data as Inventory;
    } catch (error) {
      logger.error('Error creating inventory', {
        productId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update inventory available quantity
   */
  async updateInventory(productId: string, availableQty: number): Promise<Inventory> {
    try {
      const supabase = this.client.getClient();
      
      const { data, error } = await supabase
        .from('inventory')
        .update({ available_qty: availableQty })
        .eq('product_id', parseInt(productId))
        .select()
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          throw new AppError(404, 'Inventory not found');
        }
        throw new AppError(500, `Failed to update inventory: ${error.message}`);
      }
      
      if (!data) {
        throw new AppError(404, 'Inventory not found');
      }
      
      logger.info('Inventory updated successfully', { productId, availableQty });
      return data as Inventory;
    } catch (error) {
      logger.error('Error updating inventory', {
        productId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
