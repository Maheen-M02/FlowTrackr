const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api/v1';

async function testBuyerAPI() {
  console.log('🧪 Testing Buyer API with Impersonation Token\n');

  try {
    // Step 1: Login as admin
    console.log('1️⃣ Logging in as admin...');
    const adminLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'Test123!@#'
    });
    
    const adminToken = adminLogin.data.data.token;
    console.log('✅ Admin logged in\n');

    // Step 2: Get users
    console.log('2️⃣ Fetching users...');
    const usersResponse = await axios.get(`${BASE_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    const users = usersResponse.data.data.users;
    const buyer = users.find(u => u.role === 'BUYER');
    console.log(`✅ Found buyer: ${buyer.name} (${buyer.user_id})\n`);

    // Step 3: Impersonate buyer
    console.log('3️⃣ Impersonating buyer...');
    const impersonateResponse = await axios.post(
      `${BASE_URL}/admin/impersonate/${buyer.user_id}`,
      {},
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    
    const impersonationToken = impersonateResponse.data.data.token;
    console.log('✅ Impersonation successful!\n');

    // Step 4: Test products API
    console.log('4️⃣ Testing products API...');
    try {
      const productsResponse = await axios.get(`${BASE_URL}/products`, {
        headers: { Authorization: `Bearer ${impersonationToken}` }
      });
      console.log(`✅ Products API works: ${productsResponse.data.data?.length || 0} products`);
    } catch (err) {
      console.log('❌ Products API failed:', err.response?.data || err.message);
    }

    // Step 5: Test orders API
    console.log('\n5️⃣ Testing orders API...');
    try {
      const ordersResponse = await axios.get(`${BASE_URL}/orders`, {
        headers: { Authorization: `Bearer ${impersonationToken}` }
      });
      console.log(`✅ Orders API works: ${ordersResponse.data.data?.length || 0} orders`);
      if (ordersResponse.data.data?.length > 0) {
        console.log('   Sample order:', ordersResponse.data.data[0]);
      }
    } catch (err) {
      console.log('❌ Orders API failed:', err.response?.data || err.message);
    }

    // Step 6: Test notifications API
    console.log('\n6️⃣ Testing notifications API...');
    try {
      const notificationsResponse = await axios.get(`${BASE_URL}/notifications`, {
        headers: { Authorization: `Bearer ${impersonationToken}` }
      });
      console.log(`✅ Notifications API works: ${notificationsResponse.data.data?.data?.length || 0} notifications`);
    } catch (err) {
      console.log('❌ Notifications API failed:', err.response?.data || err.message);
    }

    console.log('\n✅ Test complete!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testBuyerAPI();
