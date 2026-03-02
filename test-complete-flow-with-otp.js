require('dotenv').config();
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');

const API_BASE = 'http://localhost:3001/api/v1';
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testCompleteFlow() {
  console.log('=== Testing Complete Delivery Flow with OTP ===\n');

  try {
    // Step 1: Login as driver
    console.log('Step 1: Logging in as driver...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'driver@test.com',
      password: 'Test123!@#'
    });
    
    const token = loginResponse.data.data.token;
    console.log('✓ Login successful\n');

    // Step 2: Get driver's shipments
    console.log('Step 2: Getting driver shipments...');
    const shipmentsResponse = await axios.get(`${API_BASE}/shipments/driver/my-deliveries`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const shipments = shipmentsResponse.data.data;
    console.log(`✓ Found ${shipments.length} shipments`);
    
    if (shipments.length === 0) {
      console.log('❌ No shipments found. Create an order first.');
      return;
    }

    // Find a shipment in DELIVERED status (has OTP)
    let shipment = shipments.find(s => s.status === 'DELIVERED');
    
    if (!shipment) {
      console.log('No DELIVERED shipment found. Looking for IN_TRANSIT...');
      shipment = shipments.find(s => s.status === 'IN_TRANSIT');
      
      if (shipment) {
        console.log(`\nStep 3: Completing delivery for shipment ${shipment.shipment_id}...`);
        await axios.post(
          `${API_BASE}/shipments/${shipment.shipment_id}/complete-delivery`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✓ Delivery marked as complete. OTP generated.\n');
      } else {
        console.log('❌ No IN_TRANSIT shipment found.');
        return;
      }
    }

    // Step 4: Get the OTP from database
    console.log(`Step 4: Getting OTP for shipment ${shipment.shipment_id}...`);
    const { data: otpData, error: otpError } = await supabase
      .from('otp_verifications')
      .select('*')
      .eq('shipment_id', shipment.shipment_id)
      .order('otp_id', { ascending: false })
      .limit(1)
      .single();

    if (otpError || !otpData) {
      console.log('❌ No OTP found:', otpError);
      return;
    }

    console.log('✓ OTP found:', otpData.otp_code);
    console.log('  Verified:', otpData.verified);
    console.log();

    // Step 5: Complete the order with OTP
    console.log('Step 5: Completing order with OTP...');
    console.log('Request:', {
      url: `${API_BASE}/shipments/${shipment.shipment_id}/status`,
      method: 'PATCH',
      body: {
        status: 'COMPLETED',
        otp: otpData.otp_code
      }
    });
    console.log();

    const completeResponse = await axios.patch(
      `${API_BASE}/shipments/${shipment.shipment_id}/status`,
      {
        status: 'COMPLETED',
        otp: otpData.otp_code
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    console.log('✓ Order completed successfully!');
    console.log('Response:', completeResponse.data);
    console.log();

    // Step 6: Verify final state
    console.log('Step 6: Verifying final state...');
    const { data: finalShipment } = await supabase
      .from('shipments')
      .select('*')
      .eq('shipment_id', shipment.shipment_id)
      .single();

    const { data: finalOTP } = await supabase
      .from('otp_verifications')
      .select('*')
      .eq('shipment_id', shipment.shipment_id)
      .order('otp_id', { ascending: false })
      .limit(1)
      .single();

    console.log('Final shipment status:', finalShipment.status);
    console.log('Final OTP verified:', finalOTP.verified);
    console.log();

    if (finalShipment.status === 'COMPLETED' && finalOTP.verified) {
      console.log('✅ COMPLETE FLOW SUCCESSFUL!');
    } else {
      console.log('⚠️  Flow completed but state may be inconsistent');
    }

  } catch (error) {
    console.log('\n❌ Error occurred:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
      console.log('\nFull response:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.log('Error:', error.message);
    }
  }
}

testCompleteFlow();
