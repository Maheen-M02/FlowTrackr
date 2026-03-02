const axios = require('axios');
require('dotenv').config();

async function testConfirmAPI() {
  try {
    console.log('Testing order confirmation API...\n');

    // Login as seller first
    const loginResponse = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Logged in as seller');
    console.log('Token:', token.substring(0, 20) + '...\n');

    // Try to confirm order 21
    console.log('Attempting to confirm order 21...');
    const confirmResponse = await axios.post(
      'http://localhost:3001/api/v1/orders/21/confirm',
      {},
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    console.log('✅ Order confirmed successfully!');
    console.log('Response:', JSON.stringify(confirmResponse.data, null, 2));

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
    }
  }
}

testConfirmAPI();
