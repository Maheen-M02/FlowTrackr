const axios = require('axios');

const API_URL = 'http://localhost:3001/api/v1';

async function testAdminLogin() {
  try {
    console.log('🔐 Testing admin login...\n');

    // Login as admin
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'Test123!@#'
    });

    console.log('✅ Login successful!');
    console.log('User:', JSON.stringify(loginResponse.data.data.user, null, 2));
    console.log('Token:', loginResponse.data.data.token.substring(0, 50) + '...\n');

    const token = loginResponse.data.data.token;
    const user = loginResponse.data.data.user;

    // Check if user has ADMIN role
    if (user.role !== 'ADMIN') {
      console.log('❌ User does not have ADMIN role!');
      console.log('Current role:', user.role);
      return;
    }

    console.log('✅ User has ADMIN role\n');

    // Test admin dashboard endpoint
    console.log('📊 Testing admin dashboard endpoint...');
    const dashboardResponse = await axios.get(`${API_URL}/admin/dashboard`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Dashboard endpoint works!');
    console.log('Dashboard data:', JSON.stringify(dashboardResponse.data.data, null, 2));

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      console.log('\n🔍 Debugging 401 error:');
      console.log('- Check if backend is running on port 3001');
      console.log('- Check if admin routes are loaded in app.ts');
      console.log('- Check if requireAdmin middleware is working');
      console.log('- Check if auth middleware is extracting token correctly');
    }
  }
}

testAdminLogin();
