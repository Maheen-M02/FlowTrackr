import { getSupabaseClient } from '../../config/supabase-client-factory';
import { Product } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

export class ProductsRepository {
  /**
   * Get seller_id from user_id
   */
  private async getSellerIdFromUserId(userId: string): Promise<number | null> {
    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('sellers')
      .select('seller_id')
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return data.seller_id;
  }

  /**
   * Get product by ID
   */
  async getById(productId: number): Promise<Product | null> {
    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('products')
      .select('*')
      .eq('product_id', productId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new AppError(500, 'Failed to fetch product');
    }

    return data;
  }

  /**
   * Get products by seller user ID
   */
  async getBySellerUserId(userId: string): Promise<Product[]> {
    const sellerId = await this.getSellerIdFromUserId(userId);
    if (!sellerId) {
      return [];
    }

    const client = getSupabaseClient();
    
    // Join with sellers table to get user_id
    const { data, error } = await client
      .from('products')
      .select('*, sellers!inner(user_id)')
      .eq('seller_id', sellerId)
      .order('name', { ascending: true });

    if (error) {
      throw new AppError(500, 'Failed to fetch products');
    }

    // Flatten the response to include seller_user_id
    return (data || []).map(product => ({
      ...product,
      seller_user_id: product.sellers?.user_id,
      sellers: undefined // Remove the nested object
    }));
  }

  /**
   * Get products available to a buyer (based on buyer-seller mapping)
   */
  async getAvailableForBuyerUserId(userId: string): Promise<Product[]> {
    const client = getSupabaseClient();
    
    // Query buyer_seller_mapping directly with user_id (UUID)
    // The mapping table stores user_ids, not buyer_id/seller_id integers
    const { data: mappings, error: mappingError } = await client
      .from('buyer_seller_mapping')
      .select('seller_id')
      .eq('buyer_id', userId); // Use userId directly (UUID)

    if (mappingError) {
      console.error('[ProductsRepository] Error fetching mappings:', mappingError);
      throw new AppError(500, 'Failed to fetch seller mappings');
    }

    if (!mappings || mappings.length === 0) {
      return [];
    }

    // mappings contain seller user_ids (UUIDs), need to convert to seller_ids (integers)
    const sellerUserIds = mappings.map(m => m.seller_id);
    
    // Get seller_ids from sellers table
    const { data: sellers, error: sellersError } = await client
      .from('sellers')
      .select('seller_id, user_id')
      .in('user_id', sellerUserIds);
    
    if (sellersError || !sellers || sellers.length === 0) {
      return [];
    }
    
    const sellerIds = sellers.map(s => s.seller_id);

    // Get products from mapped sellers with seller user_id
    const { data, error } = await client
      .from('products')
      .select('*, sellers!inner(user_id)')
      .in('seller_id', sellerIds)
      .order('name', { ascending: true});

    if (error) {
      throw new AppError(500, 'Failed to fetch available products');
    }

    // Flatten the response to include seller_user_id
    return (data || []).map(product => ({
      ...product,
      seller_user_id: product.sellers?.user_id,
      sellers: undefined // Remove the nested object
    }));
  }

  /**
   * Create a new product
   */
  async createForUser(userId: string, productData: Omit<Product, 'product_id' | 'seller_id'>): Promise<Product> {
    const sellerId = await this.getSellerIdFromUserId(userId);
    if (!sellerId) {
      throw new AppError(400, 'User is not a seller');
    }

    const client = getSupabaseClient();
    
    // Build insert data - only include fields that exist in the database
    const insertData: any = {
      name: productData.name,
      price: productData.price,
      seller_id: sellerId,
    };
    
    // Include description if provided (column may not exist yet)
    if (productData.description) {
      insertData.description = productData.description;
    }
    
    const { data, error } = await client
      .from('products')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      // If description column doesn't exist yet, retry without it
      if (error.message?.includes('description') && insertData.description) {
        console.warn('[ProductsRepository] Description column not found, retrying without it');
        delete insertData.description;
        
        const { data: retryData, error: retryError } = await client
          .from('products')
          .insert(insertData)
          .select()
          .single();
        
        if (retryError) {
          console.error('[ProductsRepository] Error creating product:', retryError);
          throw new AppError(500, 'Failed to create product');
        }
        
        return retryData;
      }
      
      console.error('[ProductsRepository] Error creating product:', error);
      throw new AppError(500, 'Failed to create product');
    }

    return data;
  }

  /**
   * Update a product
   */
  async update(productId: number, updates: Partial<Omit<Product, 'product_id' | 'seller_id'>>): Promise<Product> {
    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('products')
      .update(updates)
      .eq('product_id', productId)
      .select()
      .single();

    if (error) {
      // If description column doesn't exist and we're trying to update it, retry without it
      if (error.message?.includes('description') && updates.description !== undefined) {
        console.warn('[ProductsRepository] Description column not found, retrying without it');
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { description: _description, ...updatesWithoutDescription } = updates;
        
        const { data: retryData, error: retryError } = await client
          .from('products')
          .update(updatesWithoutDescription)
          .eq('product_id', productId)
          .select()
          .single();
        
        if (retryError) {
          if (retryError.code === 'PGRST116') {
            throw new AppError(404, 'Product not found');
          }
          throw new AppError(500, 'Failed to update product');
        }
        
        return retryData;
      }
      
      if (error.code === 'PGRST116') {
        throw new AppError(404, 'Product not found');
      }
      throw new AppError(500, 'Failed to update product');
    }

    return data;
  }

  /**
   * Delete a product
   * Note: This will set product_id to NULL in order_items to preserve order history
   */
  async delete(productId: number): Promise<void> {
    const client = getSupabaseClient();
    
    // First, set product_id to NULL in order_items to preserve order history
    // This allows the product to be deleted while keeping order records intact
    const { error: updateError } = await client
      .from('order_items')
      .update({ product_id: null })
      .eq('product_id', productId);

    if (updateError) {
      logger.error('Failed to update order items', { 
        productId, 
        error: updateError.message 
      });
      throw new AppError(500, 'Failed to update order references');
    }

    // Delete inventory (if exists)
    await client
      .from('inventory')
      .delete()
      .eq('product_id', productId);

    // Now delete the product
    const { error } = await client
      .from('products')
      .delete()
      .eq('product_id', productId);

    if (error) {
      logger.error('Failed to delete product', { 
        productId, 
        error: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      throw new AppError(500, `Failed to delete product: ${error.message}`);
    }

    logger.info('Product deleted successfully', { productId });
  }

  /**
   * Check if product belongs to seller (by user_id)
   */
  async belongsToSellerUser(productId: number, userId: string): Promise<boolean> {
    const sellerId = await this.getSellerIdFromUserId(userId);
    if (!sellerId) {
      return false;
    }

    const client = getSupabaseClient();
    
    const { data, error } = await client
      .from('products')
      .select('product_id')
      .eq('product_id', productId)
      .eq('seller_id', sellerId)
      .single();

    if (error || !data) {
      return false;
    }

    return true;
  }
}
