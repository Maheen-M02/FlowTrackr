import { PaymentRepository } from './payments.repository';
import { Payment, PaymentStatus } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * Payment service for managing payments
 * Requirements: 7.6
 */
export class PaymentService {
  constructor(private paymentRepository: PaymentRepository) {}

  /**
   * Create a payment record
   * Requirements: 7.6
   */
  async createPayment(orderId: string, amount: number): Promise<Payment> {
    try {
      if (amount <= 0) {
        throw new AppError(400, 'Payment amount must be positive');
      }

      logger.info('Creating payment', { orderId, amount });

      const payment = await this.paymentRepository.createPayment({
        order_id: orderId,
        amount,
        status: PaymentStatus.SUCCESS,
      });

      logger.info('Payment created successfully', { paymentId: payment.payment_id });

      return payment;
    } catch (error) {
      logger.error('Error creating payment', {
        orderId,
        amount,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get payment by order ID
   */
  async getPaymentByOrder(orderId: string): Promise<Payment | null> {
    try {
      return await this.paymentRepository.getPaymentByOrder(orderId);
    } catch (error) {
      logger.error('Error getting payment', {
        orderId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
