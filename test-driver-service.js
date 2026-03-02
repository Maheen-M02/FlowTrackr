const axios = require('axios');
require('dotenv').config();

async function testDriverService() {
  try {
    console.log('Testing driver service...\n');

    // Login as seller
    const loginResponse = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Logged in as seller\n');

    // Try to get available drivers (this is what fails in order confirmation)
    console.log('Attempting to get available drivers...');
    
    try {
      const driversResponse = await axios.get('http://localhost:3001/api/v1/drivers/available', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      console.log('✅ Got drivers:', driversResponse.data);
    } catch (error) {
      console.error('❌ Failed to get drivers');
      console.error('Error:', error.response?.data || error.message);
      console.error('Status:', error.response?.status);
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testDriverService();
