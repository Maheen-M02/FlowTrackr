const axios = require('axios');
require('dotenv').config();

const API_BASE = 'http://localhost:3001/api/v1';

async function debugOrders() {
  console.log('🔍 Debugging Orders 400 Error...\n');

  try {
    // Login as buyer
    console.log('1️⃣ Logging in as buyer...');
    const loginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    
    const token = loginRes.data.data.token;
    console.log('✅ Login successful\n');

    // Try to get orders
    console.log('2️⃣ Attempting to get orders...');
    try {
      const ordersRes = await axios.get(`${API_BASE}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Orders retrieved:', ordersRes.data);
    } catch (error) {
      console.error('❌ Orders request failed:');
      console.error('   Status:', error.response?.status);
      console.error('   Error:', error.response?.data);
      console.error('   Headers sent:', error.config?.headers);
    }

    // Login as seller
    console.log('\n3️⃣ Logging in as seller...');
    const sellerLoginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });
    
    const sellerToken = sellerLoginRes.data.data.token;
    console.log('✅ Login successful\n');

    // Try to get orders as seller
    console.log('4️⃣ Attempting to get orders as seller...');
    try {
      const sellerOrdersRes = await axios.get(`${API_BASE}/orders`, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      console.log('✅ Orders retrieved:', sellerOrdersRes.data);
    } catch (error) {
      console.error('❌ Orders request failed:');
      console.error('   Status:', error.response?.status);
      console.error('   Error:', error.response?.data);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('   Response:', error.response.data);
    }
  }
}

debugOrders();
