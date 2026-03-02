import { ISupabaseClient } from '../../config/supabase';
import { Order, OrderItem, OrderStatus, BuyerSellerMapping } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * Order repository for managing orders
 * Requirements: 3.3, 3.4, 19.2
 */
export class OrderRepository {
  constructor(private client: ISupabaseClient) {}

  /**
   * Create a new order using Supabase client directly
   * Requirements: 3.3
   */
  async createOrder(orderData: {
    buyer_id: string;
    seller_id: string;
    status: OrderStatus;
    total_amount: number;
  }): Promise<Order> {
    try {
      const supabase = this.client.getClient();
      
      const { data, error } = await supabase
        .from('orders')
        .insert({
          buyer_id: orderData.buyer_id,
          seller_id: orderData.seller_id,
          status: orderData.status,
          total_amount: orderData.total_amount,
        })
        .select()
        .single();
      
      if (error) {
        logger.error('Supabase error creating order', { error });
        throw new AppError(500, `Failed to create order: ${error.message}`);
      }
      
      if (!data) {
        throw new AppError(500, 'Failed to create order');
      }
      
      logger.info('Order created successfully', { orderId: data.order_id });
      return data as Order;
    } catch (error) {
      logger.error('Error creating order', {
        orderData,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Create order items using Supabase client directly
   * Requirements: 3.4
   */
  async createOrderItems(orderId: number | string, items: Array<{
    product_id: number;
    quantity: number;
    price_per_unit: number;
  }>): Promise<OrderItem[]> {
    try {
      const supabase = this.client.getClient();
      
      const itemsToInsert = items.map(item => ({
        order_id: orderId,
        product_id: item.product_id,
        quantity: item.quantity,
        price_per_unit: item.price_per_unit,
      }));
      
      const { data, error } = await supabase
        .from('order_items')
        .insert(itemsToInsert)
        .select();
      
      if (error) {
        logger.error('Supabase error creating order items', { error });
        throw new AppError(500, `Failed to create order items: ${error.message}`);
      }
      
      if (!data) {
        throw new AppError(500, 'Failed to create order items');
      }
      
      logger.info('Order items created successfully', { orderId, itemCount: items.length });
      return data as OrderItem[];
    } catch (error) {
      logger.error('Error creating order items', {
        orderId,
        itemCount: items.length,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get order by ID
   * Requirements: 3.3
   */
  async getOrderById(orderId: string): Promise<Order | null> {
    try {
      const supabase = this.client.getClient();
      
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('order_id', orderId)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        throw new AppError(500, `Failed to get order: ${error.message}`);
      }
      
      return data as Order;
    } catch (error) {
      logger.error('Error getting order by ID', {
        orderId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get order items for an order
   */
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    try {
      const supabase = this.client.getClient();
      
      const { data, error } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderId)
        .order('order_item_id');
      
      if (error) {
        throw new AppError(500, `Failed to get order items: ${error.message}`);
      }
      
      return (data || []) as OrderItem[];
    } catch (error) {
      logger.error('Error getting order items', {
        orderId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get orders by buyer ID
   * Requirements: 3.3
   */
  async getOrdersByBuyer(buyerId: string): Promise<Order[]> {
    try {
      const supabase = this.client.getClient();
      
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('buyer_id', buyerId)
        .order('created_at', { ascending: false });
      
      if (error) {
        throw new AppError(500, `Failed to get orders: ${error.message}`);
      }
      
      return (data || []) as Order[];
    } catch (error) {
      logger.error('Error getting orders by buyer', {
        buyerId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get orders by seller ID
   * Requirements: 3.3
   */
  async getOrdersBySeller(sellerId: string): Promise<Order[]> {
    try {
      const supabase = this.client.getClient();
      
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('seller_id', sellerId)
        .order('created_at', { ascending: false });
      
      if (error) {
        throw new AppError(500, `Failed to get orders: ${error.message}`);
      }
      
      return (data || []) as Order[];
    } catch (error) {
      logger.error('Error getting orders by seller', {
        sellerId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update order status
   * Requirements: 3.3
   */
  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    try {
      const supabase = this.client.getClient();
      
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('order_id', orderId)
        .select()
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          throw new AppError(404, 'Order not found');
        }
        throw new AppError(500, `Failed to update order: ${error.message}`);
      }
      
      if (!data) {
        throw new AppError(404, 'Order not found');
      }
      
      logger.info('Order status updated', { orderId, status });
      return data as Order;
    } catch (error) {
      logger.error('Error updating order status', {
        orderId,
        status,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get buyer-seller mapping
   * Requirements: 19.2
   */
  async getBuyerSellerMapping(buyerId: string, sellerId: string): Promise<BuyerSellerMapping | null> {
    try {
      const supabase = this.client.getClient();
      
      const { data, error } = await supabase
        .from('buyer_seller_mapping')
        .select('*')
        .eq('buyer_id', buyerId)
        .eq('seller_id', sellerId)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        throw new AppError(500, `Failed to get mapping: ${error.message}`);
      }
      
      return data as BuyerSellerMapping;
    } catch (error) {
      logger.error('Error getting buyer-seller mapping', {
        buyerId,
        sellerId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
