import { OTPRepository } from './otp.repository';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * OTP service for generating and verifying OTPs
 * Requirements: 7.1, 7.2, 7.3, 7.4
 */
export class OTPService {
  constructor(private otpRepository: OTPRepository) {}

  /**
   * Generate a 6-digit OTP
   * Requirements: 7.1, 7.2
   */
  async generateOTP(shipmentId: string): Promise<string> {
    try {
      // Generate random 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      // Store in database (no expiration tracking in DB - table doesn't have expires_at column)
      await this.otpRepository.createOTP(shipmentId, otp);

      logger.info('OTP generated successfully', { shipmentId });

      return otp;
    } catch (error) {
      logger.error('Error generating OTP', {
        shipmentId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Verify OTP for a shipment
   * Requirements: 7.3, 7.4, 7.8, 7.9
   */
  async verifyOTP(shipmentId: string, otp: string): Promise<boolean> {
    try {
      // Get OTP record for shipment
      const otpRecord = await this.otpRepository.getOTPByShipment(shipmentId);

      if (!otpRecord) {
        throw new AppError(400, 'No OTP found for this shipment');
      }

      // Check if OTP matches (column is 'otp_code' not 'otp')
      if (otpRecord.otp_code !== otp) {
        logger.warn('OTP verification failed: incorrect OTP', { shipmentId });
        throw new AppError(400, 'Incorrect OTP');
      }

      // Check if OTP has already been verified
      if (otpRecord.verified) {
        logger.warn('OTP verification failed: already verified', { shipmentId });
        throw new AppError(400, 'OTP has already been used');
      }

      // Mark OTP as verified
      await this.otpRepository.markOTPVerified(otpRecord.otp_id);

      logger.info('OTP verified successfully', { shipmentId });

      return true;
    } catch (error) {
      logger.error('Error verifying OTP', {
        shipmentId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
