require('dotenv').config();
const axios = require('axios');

const API_BASE = 'http://localhost:3001/api/v1';

async function testCompleteDelivery() {
  console.log('=== Testing Complete Delivery API ===\n');
  
  try {
    // Step 1: Login as driver
    console.log('Step 1: Logging in as driver...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'driver@test.com',
      password: 'Test123!@#'
    });
    
    const token = loginResponse.data.data.token;
    console.log('✓ Login successful');
    console.log('Token:', token.substring(0, 50) + '...');
    console.log();
    
    // Step 2: Get shipments for driver
    console.log('Step 2: Getting shipments for driver...');
    const shipmentsResponse = await axios.get(`${API_BASE}/shipments/driver/my-deliveries`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('✓ Shipments retrieved:', shipmentsResponse.data.data.length);
    const shipment = shipmentsResponse.data.data[0];
    if (shipment) {
      console.log('First shipment:', {
        shipment_id: shipment.shipment_id,
        status: shipment.status,
        order_id: shipment.order_id
      });
    }
    console.log();
    
    // Step 3: Get OTP for shipment 12
    console.log('Step 3: Getting OTP for shipment 12...');
    const { createClient } = require('@supabase/supabase-js');
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    
    const { data: otpData } = await supabase
      .from('otp_verifications')
      .select('*')
      .eq('shipment_id', 12)
      .order('otp_id', { ascending: false })
      .limit(1)
      .single();
    
    console.log('OTP for shipment 12:', otpData);
    console.log();
    
    if (!otpData) {
      console.log('❌ No OTP found for shipment 12');
      return;
    }
    
    // Step 4: Try to complete delivery
    console.log('Step 4: Attempting to complete delivery...');
    console.log('Request:', {
      url: `${API_BASE}/shipments/12/status`,
      method: 'PATCH',
      body: {
        status: 'COMPLETED',
        otp: otpData.otp_code
      }
    });
    console.log();
    
    const completeResponse = await axios.patch(
      `${API_BASE}/shipments/12/status`,
      {
        status: 'COMPLETED',
        otp: otpData.otp_code
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    
    console.log('✓ Delivery completed successfully!');
    console.log('Response:', completeResponse.data);
    
  } catch (error) {
    console.log('❌ Error occurred:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testCompleteDelivery();
