require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRLSStatus() {
  console.log('=== Checking RLS Status on Tables ===\n');
  
  // Check drivers table
  const { data: drivers, error: driversError } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', '2eecd559-2eaf-41db-86a3-3a271061857e');
  
  console.log('Drivers table query:');
  console.log('  Result:', drivers ? `${drivers.length} rows` : 'null');
  console.log('  Error:', driversError);
  console.log();
  
  // Check shipment 13
  const { data: shipment13, error: shipment13Error } = await supabase
    .from('shipments')
    .select('*')
    .eq('shipment_id', 13)
    .single();
  
  console.log('Shipment 13:');
  console.log('  Data:', shipment13);
  console.log('  Error:', shipment13Error);
  console.log();
  
  // Check OTP for shipment 13
  if (shipment13) {
    const { data: otp, error: otpError } = await supabase
      .from('otp_verifications')
      .select('*')
      .eq('shipment_id', 13)
      .order('otp_id', { ascending: false })
      .limit(1);
    
    console.log('OTP for shipment 13:');
    console.log('  Data:', otp);
    console.log('  Error:', otpError);
  }
}

checkRLSStatus().catch(console.error);
