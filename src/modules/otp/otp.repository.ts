import { BaseRepository } from '../../repositories/base.repository';
import { ISupabaseClient } from '../../config/supabase';
import { OTPVerification } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

/**
 * OTP repository for managing OTP verifications
 * Requirements: 7.2
 */
export class OTPRepository extends BaseRepository<OTPVerification> {
  constructor(client: ISupabaseClient) {
    super(client, 'otp_verifications');
  }

  /**
   * Create a new OTP verification record
   * Requirements: 7.2
   * Uses direct Supabase client to bypass execute_sql RPC issues
   */
  async createOTP(shipmentId: string, otp: string): Promise<OTPVerification> {
    try {
      // Use direct Supabase client instead of execute_sql RPC
      // Actual schema: otp_id, shipment_id, otp_code (NOT otp), verified, verified_at
      // No expires_at or created_at columns exist
      const { data, error } = await this.client.getClient()
        .from('otp_verifications')
        .insert({
          shipment_id: parseInt(shipmentId),
          otp_code: otp, // Column is named 'otp_code' not 'otp'
          verified: false,
        })
        .select()
        .single();
      
      if (error) {
        logger.error('Supabase insert error', { error, shipmentId });
        throw new AppError(500, `Failed to create OTP verification: ${error.message}`);
      }
      
      if (!data) {
        throw new AppError(500, 'Failed to create OTP verification - no data returned');
      }
      
      logger.info('OTP created successfully', { shipmentId, otpId: data.otp_id });
      return data as OTPVerification;
    } catch (error) {
      logger.error('Error creating OTP', {
        shipmentId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Get OTP by shipment ID
   * Requirements: 7.2
   * Uses direct Supabase client to bypass execute_sql RPC issues
   */
  async getOTPByShipment(shipmentId: string): Promise<OTPVerification | null> {
    try {
      // Use direct Supabase client instead of execute_sql RPC
      // Order by otp_id descending to get the most recent (no created_at column exists)
      const { data, error } = await this.client.getClient()
        .from('otp_verifications')
        .select('*')
        .eq('shipment_id', parseInt(shipmentId))
        .order('otp_id', { ascending: false })
        .limit(1)
        .maybeSingle();
      
      if (error) {
        logger.error('Supabase select error', { error, shipmentId });
        throw new AppError(500, `Failed to get OTP: ${error.message}`);
      }
      
      return data as OTPVerification | null;
    } catch (error) {
      logger.error('Error getting OTP by shipment', {
        shipmentId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Mark OTP as verified
   * Requirements: 7.2
   * Uses direct Supabase client to bypass execute_sql RPC issues
   */
  async markOTPVerified(otpId: string): Promise<void> {
    try {
      // Use direct Supabase client instead of execute_sql RPC
      const { error } = await this.client.getClient()
        .from('otp_verifications')
        .update({ verified: true })
        .eq('otp_id', parseInt(otpId));
      
      if (error) {
        logger.error('Supabase update error', { error, otpId });
        throw new AppError(500, `Failed to mark OTP as verified: ${error.message}`);
      }
      
      logger.info('OTP marked as verified', { otpId });
    } catch (error) {
      logger.error('Error marking OTP as verified', {
        otpId,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
