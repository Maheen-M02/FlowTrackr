import { OrderRepository } from './orders.repository';
import { InventoryService } from '../inventory/inventory.service';
import { Order, OrderStatus, OrderItem } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';
import { validateOrderTransition } from './order-state-machine';

/**
 * Order service for managing order lifecycle
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.7, 4.1, 4.2, 4.3, 5.1, 5.2, 5.3, 5.4, 5.5
 */
export class OrderService {
  constructor(
    private orderRepository: OrderRepository,
    private inventoryService: InventoryService
  ) {}

  /**
   * Create a new order
   * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.7
   */
  async createOrder(
    buyerId: string,
    sellerId: string,
    items: Array<{ product_id: number; quantity: number; price_per_unit: number }>
  ): Promise<Order & { items: OrderItem[] }> {
    try {
      // Validate inputs
      if (!items || items.length === 0) {
        throw new AppError(400, 'Order must contain at least one item');
      }

      // REMOVED: Buyer-seller mapping check - allow all orders
      // This allows buyers to order from any seller without pre-approval

      // Validate inventory availability for all items
      for (const item of items) {
        const available = await this.inventoryService.checkAvailability(
          String(item.product_id), // Convert to string for inventory service
          item.quantity
        );
        if (!available) {
          throw new AppError(400, `Insufficient inventory for product ${item.product_id}`);
        }
      }

      // Calculate total amount
      const totalAmount = items.reduce(
        (sum, item) => sum + item.quantity * item.price_per_unit,
        0
      );

      logger.info('Creating order', { buyerId, sellerId, itemCount: items.length, totalAmount });

      // Create order with status PENDING
      const order = await this.orderRepository.createOrder({
        buyer_id: buyerId,
        seller_id: sellerId,
        status: OrderStatus.PENDING,
        total_amount: totalAmount,
      });

      // Create order items
      const orderItems = await this.orderRepository.createOrderItems(order.order_id, items);

      // Reserve inventory (service will convert product_id to string internally)
      await this.inventoryService.reserveInventory(orderItems);

      logger.info('Order created successfully', { orderId: order.order_id });

      return {
        ...order,
        items: orderItems,
      };
    } catch (error) {
      logger.error('Error creating order', {
        buyerId,
        sellerId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get order by ID
   */
  async getOrderById(orderId: string): Promise<(Order & { items: OrderItem[] }) | null> {
    try {
      const order = await this.orderRepository.getOrderById(orderId);
      if (!order) {
        return null;
      }

      const items = await this.orderRepository.getOrderItems(orderId);

      return {
        ...order,
        items,
      };
    } catch (error) {
      logger.error('Error getting order', {
        orderId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get orders by buyer
   */
  async getOrdersByBuyer(buyerId: string): Promise<Order[]> {
    try {
      return await this.orderRepository.getOrdersByBuyer(buyerId);
    } catch (error) {
      logger.error('Error getting orders by buyer', {
        buyerId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get orders by seller
   */
  async getOrdersBySeller(sellerId: string): Promise<Order[]> {
    try {
      return await this.orderRepository.getOrdersBySeller(sellerId);
    } catch (error) {
      logger.error('Error getting orders by seller', {
        sellerId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Confirm an order (seller action)
   * Requirements: 4.1, 4.2, 4.3
   * Note: Shipment creation and driver assignment are handled by the controller
   */
  async confirmOrder(orderId: string, sellerId: string): Promise<Order> {
    try {
      // Get order
      const order = await this.orderRepository.getOrderById(orderId);

      if (!order) {
        throw new AppError(404, 'Order not found');
      }

      // Validate order belongs to seller
      if (order.seller_id !== sellerId) {
        throw new AppError(403, 'Order does not belong to this seller');
      }

      // Validate order status is PENDING
      validateOrderTransition(order.status, OrderStatus.CONFIRMED);

      logger.info('Confirming order', { orderId, sellerId });

      // Update order status to CONFIRMED
      const updatedOrder = await this.orderRepository.updateOrderStatus(
        orderId,
        OrderStatus.CONFIRMED
      );

      logger.info('Order confirmed successfully', { orderId });

      return updatedOrder;
    } catch (error) {
      logger.error('Error confirming order', {
        orderId,
        sellerId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Reject an order (seller action)
   * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
   */
  async rejectOrder(orderId: string, sellerId: string): Promise<Order> {
    try {
      // Get order
      const order = await this.orderRepository.getOrderById(orderId);

      if (!order) {
        throw new AppError(404, 'Order not found');
      }

      // Validate order belongs to seller
      if (order.seller_id !== sellerId) {
        throw new AppError(403, 'Order does not belong to this seller');
      }

      // Validate order status is PENDING
      validateOrderTransition(order.status, OrderStatus.REJECTED);

      logger.info('Rejecting order', { orderId, sellerId });

      // Get order items
      const orderItems = await this.orderRepository.getOrderItems(orderId);

      // Update order status to REJECTED
      const updatedOrder = await this.orderRepository.updateOrderStatus(
        orderId,
        OrderStatus.REJECTED
      );

      // Release inventory
      await this.inventoryService.releaseInventory(orderItems);

      logger.info('Order rejected successfully', { orderId });

      return updatedOrder;
    } catch (error) {
      logger.error('Error rejecting order', {
        orderId,
        sellerId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
