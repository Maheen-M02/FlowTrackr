/**
 * Test OTP table with minimal columns
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testMinimal() {
  console.log('Testing otp_verifications with different column combinations...\n');
  
  // Test 1: Only shipment_id and verified
  console.log('Test 1: shipment_id + verified');
  let result = await supabase
    .from('otp_verifications')
    .insert({
      shipment_id: 999999,
      verified: false
    })
    .select()
    .single();
  
  console.log('Result:', result.error ? result.error.message : 'Success');
  if (result.data) {
    console.log('Columns:', Object.keys(result.data).join(', '));
    // Clean up
    await supabase.from('otp_verifications').delete().eq('otp_id', result.data.otp_id);
  }
  console.log('');
  
  // Test 2: Add otp_code instead of otp
  console.log('Test 2: shipment_id + otp_code + verified');
  result = await supabase
    .from('otp_verifications')
    .insert({
      shipment_id: 999999,
      otp_code: 'TEST123',
      verified: false
    })
    .select()
    .single();
  
  console.log('Result:', result.error ? result.error.message : 'Success');
  if (result.data) {
    console.log('Columns:', Object.keys(result.data).join(', '));
    // Clean up
    await supabase.from('otp_verifications').delete().eq('otp_id', result.data.otp_id);
  }
  console.log('');
  
  // Test 3: Add verification_code instead
  console.log('Test 3: shipment_id + verification_code + verified');
  result = await supabase
    .from('otp_verifications')
    .insert({
      shipment_id: 999999,
      verification_code: 'TEST123',
      verified: false
    })
    .select()
    .single();
  
  console.log('Result:', result.error ? result.error.message : 'Success');
  if (result.data) {
    console.log('Columns:', Object.keys(result.data).join(', '));
    // Clean up
    await supabase.from('otp_verifications').delete().eq('otp_id', result.data.otp_id);
  }
  console.log('');
  
  // Test 4: Add code instead
  console.log('Test 4: shipment_id + code + verified');
  result = await supabase
    .from('otp_verifications')
    .insert({
      shipment_id: 999999,
      code: 'TEST123',
      verified: false
    })
    .select()
    .single();
  
  console.log('Result:', result.error ? result.error.message : 'Success');
  if (result.data) {
    console.log('Columns:', Object.keys(result.data).join(', '));
    // Clean up
    await supabase.from('otp_verifications').delete().eq('otp_id', result.data.otp_id);
  }
}

testMinimal();
