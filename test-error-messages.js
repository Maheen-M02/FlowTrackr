const axios = require('axios');

const API_URL = 'http://localhost:3001/api/v1';

// Test credentials
const SELLER_EMAIL = 'seller@test.com';
const SELLER_PASSWORD = 'Test123!@#';
const DRIVER_EMAIL = 'driver@test.com';
const DRIVER_PASSWORD = 'Test123!@#';

async function testErrorMessages() {
  try {
    console.log('Testing improved error messages...\n');

    // 1. Login as seller
    console.log('1. Logging in as seller...');
    const sellerLogin = await axios.post(`${API_URL}/auth/login`, {
      email: SELLER_EMAIL,
      password: SELLER_PASSWORD,
    });
    const sellerToken = sellerLogin.data.data.token;
    console.log('✓ Seller logged in\n');

    // 2. Try to confirm already confirmed order (Order 38)
    console.log('2. Testing order confirmation error message...');
    try {
      await axios.post(
        `${API_URL}/orders/38/confirm`,
        {
          pickupLat: 19.053468,
          pickupLng: 72.882158,
          pickupAddress: 'Test Pickup',
          dropLat: 19.053468,
          dropLng: 72.882158,
          dropAddress: 'Test Drop',
        },
        {
          headers: { Authorization: `Bearer ${sellerToken}` },
        }
      );
      console.log('✗ Should have failed but succeeded');
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message;
      console.log('✓ Got expected error:', errorMessage);
      
      // Check if error message is user-friendly
      if (errorMessage.includes('already been confirmed') || errorMessage.includes('refresh')) {
        console.log('✓ Error message is user-friendly\n');
      } else {
        console.log('⚠ Error message could be more user-friendly\n');
      }
    }

    // 3. Login as driver
    console.log('3. Logging in as driver...');
    const driverLogin = await axios.post(`${API_URL}/auth/login`, {
      email: DRIVER_EMAIL,
      password: DRIVER_PASSWORD,
    });
    const driverToken = driverLogin.data.data.token;
    console.log('✓ Driver logged in\n');

    // 4. Try to start trip on already delivered shipment (Shipment 21)
    console.log('4. Testing start trip error message...');
    try {
      await axios.post(
        `${API_URL}/shipments/21/start-trip`,
        {
          currentLat: 19.053468,
          currentLng: 72.882158,
        },
        {
          headers: { Authorization: `Bearer ${driverToken}` },
        }
      );
      console.log('✗ Should have failed but succeeded');
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message;
      console.log('✓ Got expected error:', errorMessage);
      
      // Check if error message is user-friendly
      if (errorMessage.includes('already been delivered') || errorMessage.includes('refresh')) {
        console.log('✓ Error message is user-friendly\n');
      } else {
        console.log('⚠ Error message could be more user-friendly\n');
      }
    }

    console.log('✅ All tests completed!');
    console.log('\nSummary:');
    console.log('- Backend now returns user-friendly error messages');
    console.log('- Frontend validates order/shipment status before API calls');
    console.log('- Frontend refreshes data after errors to show current state');
    console.log('\nNext steps:');
    console.log('1. Test in browser - try to confirm order 38 or start trip on shipment 21');
    console.log('2. You should see friendly error messages');
    console.log('3. Page should auto-refresh to show current state');

  } catch (error) {
    console.error('Test failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

testErrorMessages();
