require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkShipment12() {
  console.log('=== Checking Shipment 12 ===\n');
  
  // Check shipment status
  const { data: shipment, error: shipmentError } = await supabase
    .from('shipments')
    .select('*')
    .eq('shipment_id', 12)
    .single();
  
  console.log('Shipment:', shipment);
  console.log('Shipment Error:', shipmentError);
  console.log();
  
  // Check OTP for shipment 12
  const { data: otps, error: otpError } = await supabase
    .from('otp_verifications')
    .select('*')
    .eq('shipment_id', 12)
    .order('otp_id', { ascending: false });
  
  console.log('OTPs for shipment 12:', otps);
  console.log('OTP Error:', otpError);
  console.log();
  
  // Check driver
  if (shipment) {
    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('*')
      .eq('driver_id', shipment.driver_id)
      .single();
    
    console.log('Driver:', driver);
    console.log('Driver Error:', driverError);
  }
}

checkShipment12().catch(console.error);
