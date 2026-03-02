const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function resetOTPVerification() {
  try {
    console.log('Resetting OTP verification status...');

    // Reset all verified OTPs to unverified
    const { data, error } = await supabase
      .from('otp_verifications')
      .update({ 
        verified: false,
        verified_at: null 
      })
      .eq('verified', true)
      .select();

    if (error) {
      console.error('Error resetting OTP:', error);
      return;
    }

    console.log('OTP verification reset successfully!');
    console.log('Reset OTPs:', data);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

resetOTPVerification();
