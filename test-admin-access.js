const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api/v1';

async function testAdminAccess() {
  console.log('🧪 Testing Admin Access\n');

  try {
    // Test 1: Check if backend is running
    console.log('1️⃣ Checking if backend is running...');
    try {
      await axios.get(`${BASE_URL}/health`);
      console.log('✅ Backend is running\n');
    } catch (err) {
      if (err.code === 'ECONNREFUSED') {
        console.log('❌ Backend is NOT running!');
        console.log('   Please start the backend with: npm start\n');
        return;
      }
    }

    // Test 2: Login as admin
    console.log('2️⃣ Attempting admin login...');
    try {
      const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'admin@test.com',
        password: 'Test123!@#'
      });

      console.log('✅ Login successful!');
      console.log('   Response:', JSON.stringify(loginResponse.data, null, 2));
      
      const token = loginResponse.data.token;
      const user = loginResponse.data.user;
      
      console.log(`\n   User ID: ${user.id}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Token: ${token.substring(0, 30)}...\n`);

      // Test 3: Try to access admin endpoint
      console.log('3️⃣ Testing admin endpoint access...');
      try {
        const dashboardResponse = await axios.get(`${BASE_URL}/admin/dashboard`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        console.log('✅ Admin dashboard accessible!');
        console.log('   Metrics:', JSON.stringify(dashboardResponse.data.data, null, 2));
        
        console.log('\n✅ All tests passed! Admin access is working correctly.');
        
      } catch (dashboardErr) {
        console.log('❌ Admin dashboard access failed!');
        console.log('   Status:', dashboardErr.response?.status);
        console.log('   Error:', dashboardErr.response?.data);
        
        if (dashboardErr.response?.status === 401) {
          console.log('\n💡 Issue: Authentication failed for admin endpoint');
          console.log('   The token is valid but the admin middleware is rejecting it.');
          console.log('   This means the backend needs to be restarted to load the updated code.');
          console.log('\n   Solution: Restart the backend with: npm start');
        } else if (dashboardErr.response?.status === 403) {
          console.log('\n💡 Issue: User does not have admin role');
          console.log('   The user exists but role is not ADMIN');
          console.log('\n   Solution: Run: node create-admin-user.js');
        }
      }

    } catch (loginErr) {
      console.log('❌ Login failed!');
      console.log('   Status:', loginErr.response?.status);
      console.log('   Error:', loginErr.response?.data);
      
      if (loginErr.response?.status === 401) {
        console.log('\n💡 Possible issues:');
        console.log('   1. Admin user does not exist');
        console.log('   2. Password is incorrect');
        console.log('   3. Admin role not set correctly');
        console.log('\n   Run: node create-admin-user.js');
      }
    }

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
  }
}

testAdminAccess();
