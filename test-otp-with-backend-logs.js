const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api/v1';

async function testOTPCompletion() {
  console.log('=== Testing OTP Completion with Backend Logs ===\n');

  try {
    // Step 1: Login as driver
    console.log('Step 1: Logging in as driver...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'driver@test.com',
      password: 'Test123!@#',
    });

    const driverToken = loginResponse.data.data.token;
    console.log('✓ Login successful\n');

    // Step 2: Get shipments
    console.log('Step 2: Getting driver shipments...');
    const shipmentsResponse = await axios.get(`${BASE_URL}/shipments`, {
      headers: { Authorization: `Bearer ${driverToken}` },
    });

    const shipments = shipmentsResponse.data.data;
    console.log(`✓ Found ${shipments.length} shipments\n`);

    // Find a DELIVERED shipment
    const deliveredShipment = shipments.find(s => s.status === 'DELIVERED');
    
    if (!deliveredShipment) {
      console.log('❌ No DELIVERED shipments found');
      return;
    }

    console.log(`Using shipment ${deliveredShipment.shipment_id}`);

    // Step 3: Get OTP (login as buyer first)
    console.log('\nStep 3: Logging in as buyer to get OTP...');
    const buyerLoginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#',
    });

    const buyerToken = buyerLoginResponse.data.data.token;
    
    const otpResponse = await axios.get(
      `${BASE_URL}/shipments/${deliveredShipment.shipment_id}/otp`,
      { headers: { Authorization: `Bearer ${buyerToken}` } }
    );

    const otp = otpResponse.data.data.otp_code;
    console.log(`✓ OTP: ${otp}\n`);

    // Step 4: Complete delivery with OTP
    console.log('Step 4: Completing delivery with OTP...');
    console.log('Request:', {
      url: `${BASE_URL}/shipments/${deliveredShipment.shipment_id}/status`,
      method: 'PATCH',
      body: { status: 'COMPLETED', otp },
    });
    console.log('\n⏳ Waiting for response (check backend logs for detailed error)...\n');

    const completeResponse = await axios.patch(
      `${BASE_URL}/shipments/${deliveredShipment.shipment_id}/status`,
      { status: 'COMPLETED', otp },
      { headers: { Authorization: `Bearer ${driverToken}` } }
    );

    console.log('✓ Delivery completed successfully!');
    console.log('Response:', JSON.stringify(completeResponse.data, null, 2));

  } catch (error) {
    console.log('\n❌ Error occurred:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
      console.log('\n📋 CHECK BACKEND LOGS ABOVE FOR DETAILED ERROR MESSAGE');
    } else {
      console.log('Error:', error.message);
    }
  }
}

testOTPCompletion();
