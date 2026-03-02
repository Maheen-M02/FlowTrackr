/**
 * Debug start-trip endpoint
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001';
const DRIVER_EMAIL = 'driver@test.com';
const DRIVER_PASSWORD = 'Test123!@#';

async function test() {
  try {
    // Login
    console.log('1. Logging in as driver...');
    const loginRes = await axios.post(`${BASE_URL}/api/v1/auth/login`, {
      email: DRIVER_EMAIL,
      password: DRIVER_PASSWORD,
    });
    
    const token = loginRes.data.data.token;
    console.log('✓ Login successful');

    // Get deliveries
    console.log('\n2. Getting active deliveries...');
    const deliveriesRes = await axios.get(
      `${BASE_URL}/api/v1/shipments/driver/my-deliveries`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    const shipments = deliveriesRes.data.data;
    console.log(`✓ Found ${shipments.length} active deliveries`);
    
    if (shipments.length === 0) {
      console.log('\n❌ No active shipments to test with');
      console.log('Create a shipment by:');
      console.log('1. Login as buyer and place an order');
      console.log('2. Login as seller and confirm the order');
      return;
    }

    const shipment = shipments[0];
    console.log('\nShipment details:');
    console.log('  ID:', shipment.shipment_id);
    console.log('  Order ID:', shipment.order_id);
    console.log('  Status:', shipment.status);
    console.log('  Pickup:', shipment.pickup_address);
    console.log('  Drop:', shipment.drop_address);

    if (shipment.status !== 'CREATED') {
      console.log(`\n⚠️  Shipment is in ${shipment.status} status, not CREATED`);
      console.log('Start trip only works for CREATED shipments');
      return;
    }

    // Try to start trip
    console.log(`\n3. Testing start-trip for shipment ${shipment.shipment_id}...`);
    
    try {
      const startTripRes = await axios.post(
        `${BASE_URL}/api/v1/shipments/${shipment.shipment_id}/start-trip`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      console.log('✓ Start trip successful!');
      console.log('Response:', JSON.stringify(startTripRes.data, null, 2));
    } catch (error) {
      console.log('✗ Start trip failed');
      console.log('Status:', error.response?.status);
      console.log('Error:', JSON.stringify(error.response?.data, null, 2));
      
      // Additional debugging
      if (error.response?.status === 400) {
        console.log('\n🔍 Debugging 400 error:');
        console.log('Request body:', JSON.stringify({}, null, 2));
        console.log('Headers:', { Authorization: 'Bearer [token]' });
        console.log('\nPossible causes:');
        console.log('1. Validation middleware rejecting empty body');
        console.log('2. Shipment state transition not allowed');
        console.log('3. Driver ownership validation failing');
      }
    }

  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

test();
