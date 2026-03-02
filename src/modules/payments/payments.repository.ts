import { BaseRepository } from '../../repositories/base.repository';
import { ISupabaseClient } from '../../config/supabase';
import { Payment, PaymentStatus } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * Payment repository for managing payments
 * Requirements: 7.6
 */
export class PaymentRepository extends BaseRepository<Payment> {
  constructor(client: ISupabaseClient) {
    super(client, 'payments');
  }

  /**
   * Create a new payment record
   * Requirements: 7.6
   * Uses direct Supabase client to bypass execute_sql RPC issues
   */
  async createPayment(paymentData: {
    order_id: string;
    amount: number;
    status: PaymentStatus;
  }): Promise<Payment> {
    try {
      // Use direct Supabase client instead of execute_sql RPC
      const { data, error } = await this.client.getClient()
        .from('payments')
        .insert({
          order_id: parseInt(paymentData.order_id),
          amount: paymentData.amount,
          status: paymentData.status,
        })
        .select()
        .single();
      
      if (error) {
        logger.error('Supabase insert error', { error, paymentData });
        throw new AppError(500, `Failed to create payment: ${error.message}`);
      }
      
      if (!data) {
        throw new AppError(500, 'Failed to create payment - no data returned');
      }
      
      logger.info('Payment created successfully', { paymentId: data.payment_id });
      return data as Payment;
    } catch (error) {
      logger.error('Error creating payment', {
        paymentData,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get payment by order ID
   * Requirements: 7.6
   */
  async getPaymentByOrder(orderId: string): Promise<Payment | null> {
    try {
      return await this.findOne('order_id = $1', [orderId]);
    } catch (error) {
      logger.error('Error getting payment by order', {
        orderId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Update payment status
   * Requirements: 7.6
   */
  async updatePaymentStatus(paymentId: string, status: PaymentStatus): Promise<Payment> {
    try {
      const sql = `
        UPDATE payments
        SET status = $1
        WHERE payment_id = $2
        RETURNING *
      `;
      
      const result = await this.client.queryOne<Payment>(sql, [status, paymentId]);
      
      if (!result) {
        throw new AppError(404, 'Payment not found');
      }
      
      logger.info('Payment status updated', { paymentId, status });
      return result;
    } catch (error) {
      logger.error('Error updating payment status', {
        paymentId,
        status,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
