const axios = require('axios');
require('dotenv').config();

async function testConfirmOrder16() {
  try {
    console.log('Testing order confirmation with order 16...\n');

    // Login as seller
    console.log('1. Logging in as seller...');
    const loginResponse = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Logged in successfully\n');

    // Confirm order 16
    console.log('2. Confirming order 16...');
    const confirmResponse = await axios.post(
      'http://localhost:3001/api/v1/orders/16/confirm',
      {},
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    console.log('✅ Order confirmed successfully!\n');
    console.log('Response:');
    console.log(JSON.stringify(confirmResponse.data, null, 2));

    if (confirmResponse.data.data.shipment) {
      console.log('\n✅ Shipment created:');
      console.log('- Shipment ID:', confirmResponse.data.data.shipment.shipment_id);
      console.log('- Driver ID:', confirmResponse.data.data.shipment.driver_id);
      console.log('- Status:', confirmResponse.data.data.shipment.status);
      console.log('- Pickup:', confirmResponse.data.data.shipment.pickup_address);
      console.log('- Drop:', confirmResponse.data.data.shipment.drop_address);
    }

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Full error:', JSON.stringify(error.response.data, null, 2));
    }
    
    if (error.response?.status === 500) {
      console.log('\n⚠️  500 Error - Possible causes:');
      console.log('1. Backend server not restarted after code changes');
      console.log('2. Database connection issue');
      console.log('3. Missing driver or invalid driver_id type');
      console.log('\nPlease restart the backend server:');
      console.log('  npm start');
    }
  }
}

testConfirmOrder16();
