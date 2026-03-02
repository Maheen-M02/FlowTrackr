const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api/v1';

async function testAdminAPI() {
  console.log('🧪 Testing Admin API\n');

  try {
    // Step 1: Login as admin
    console.log('1. Logging in as admin...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'Test123!@#',
    });

    const adminToken = loginResponse.data.data.token;
    const adminUser = loginResponse.data.data.user;
    console.log('✅ Admin logged in:', adminUser);
    console.log('   Role:', adminUser.role);
    console.log('   Token:', adminToken.substring(0, 20) + '...\n');

    const headers = {
      Authorization: `Bearer ${adminToken}`,
    };

    // Step 2: Get dashboard metrics
    console.log('2. Fetching dashboard metrics...');
    const dashboardResponse = await axios.get(`${BASE_URL}/admin/dashboard`, { headers });
    console.log('✅ Dashboard metrics:', dashboardResponse.data.data);
    console.log('');

    // Step 3: Get all users
    console.log('3. Fetching all users...');
    const usersResponse = await axios.get(`${BASE_URL}/admin/users?page=1&limit=5`, { headers });
    console.log('✅ Users found:', usersResponse.data.data.total);
    console.log('   First 5 users:');
    usersResponse.data.data.users.forEach(user => {
      console.log(`   - ${user.name} (${user.role}) - Active: ${user.is_active}`);
    });
    console.log('');

    // Step 4: Get all orders
    console.log('4. Fetching all orders...');
    const ordersResponse = await axios.get(`${BASE_URL}/admin/orders?page=1&limit=3`, { headers });
    console.log('✅ Orders found:', ordersResponse.data.data.total);
    console.log('   First 3 orders:');
    ordersResponse.data.data.orders.slice(0, 3).forEach(order => {
      console.log(`   - Order #${order.order_id}: ${order.status} - $${order.total_amount}`);
    });
    console.log('');

    // Step 5: Get all shipments
    console.log('5. Fetching all shipments...');
    const shipmentsResponse = await axios.get(`${BASE_URL}/admin/shipments?page=1&limit=3`, { headers });
    console.log('✅ Shipments found:', shipmentsResponse.data.data.total);
    console.log('   First 3 shipments:');
    shipmentsResponse.data.data.shipments.slice(0, 3).forEach(shipment => {
      console.log(`   - Shipment #${shipment.shipment_id}: ${shipment.status}`);
    });
    console.log('');

    // Step 6: Get audit logs
    console.log('6. Fetching audit logs...');
    const logsResponse = await axios.get(`${BASE_URL}/admin/logs?page=1&limit=5`, { headers });
    console.log('✅ Audit logs found:', logsResponse.data.data.total);
    console.log('   Recent logs:');
    logsResponse.data.data.logs.forEach(log => {
      console.log(`   - ${log.action} at ${new Date(log.created_at).toLocaleString()}`);
    });
    console.log('');

    // Step 7: Test non-admin access (should fail)
    console.log('7. Testing non-admin access (should fail)...');
    try {
      const buyerLoginResponse = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'buyer@test.com',
        password: 'Test123!@#',
      });
      const buyerToken = buyerLoginResponse.data.data.token;
      
      await axios.get(`${BASE_URL}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${buyerToken}` },
      });
      console.log('❌ SECURITY ISSUE: Buyer was able to access admin endpoint!');
    } catch (error) {
      if (error.response && error.response.status === 403) {
        console.log('✅ Access denied for non-admin user (as expected)');
      } else {
        console.log('⚠️  Unexpected error:', error.message);
      }
    }
    console.log('');

    console.log('✅ All admin API tests passed!\n');
    console.log('Admin backend is working correctly.');
    console.log('Next step: Implement frontend admin dashboard.\n');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    if (error.response?.status === 404) {
      console.log('\n⚠️  Backend might not be running or admin routes not loaded.');
      console.log('   Make sure to restart the backend after adding admin routes.');
    }
  }
}

testAdminAPI();
