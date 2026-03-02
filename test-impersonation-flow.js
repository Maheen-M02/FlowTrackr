const axios = require('axios');

const API_URL = 'http://localhost:3001/api/v1';

async function testImpersonationFlow() {
  console.log('🧪 Testing Complete Impersonation Flow\n');

  try {
    // Step 1: Login as admin
    console.log('1️⃣ Logging in as admin...');
    const adminLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'Test123!@#'
    });
    
    const adminToken = adminLogin.data.data.token;
    const adminUser = adminLogin.data.data.user;
    console.log('✅ Admin logged in:', adminUser.name, '- Role:', adminUser.role);
    console.log('   Admin Token:', adminToken.substring(0, 50) + '...\n');

    // Step 2: Get a buyer user to impersonate
    console.log('2️⃣ Getting buyer user...');
    const usersResponse = await axios.get(`${API_URL}/admin/users?role=BUYER&limit=1`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    const buyerUser = usersResponse.data.data.users[0];
    console.log('✅ Found buyer:', buyerUser.name, '- ID:', buyerUser.user_id, '\n');

    // Step 3: Impersonate the buyer
    console.log('3️⃣ Impersonating buyer...');
    const impersonateResponse = await axios.post(
      `${API_URL}/admin/impersonate/${buyerUser.user_id}`,
      {},
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    
    const impersonationToken = impersonateResponse.data.data.token;
    const impersonatedUser = impersonateResponse.data.data.user;
    console.log('✅ Impersonation successful!');
    console.log('   Impersonated User:', impersonatedUser.name, '- Role:', impersonatedUser.role);
    console.log('   Impersonation Token:', impersonationToken.substring(0, 50) + '...\n');

    // Step 4: Try to access buyer endpoints with impersonation token
    console.log('4️⃣ Testing buyer endpoints with impersonation token...');
    
    // Test products endpoint (should work for buyer)
    try {
      const productsResponse = await axios.get(`${API_URL}/products`, {
        headers: { Authorization: `Bearer ${impersonationToken}` }
      });
      console.log('✅ Products API works:', productsResponse.data.data.length, 'products');
    } catch (err) {
      console.log('❌ Products API failed:', err.response?.data?.error || err.message);
    }

    // Test orders endpoint (should work for buyer)
    try {
      const ordersResponse = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${impersonationToken}` }
      });
      console.log('✅ Orders API works:', ordersResponse.data.data.length, 'orders');
    } catch (err) {
      console.log('❌ Orders API failed:', err.response?.data?.error || err.message);
    }

    // Step 5: Try to access admin endpoints with impersonation token (should fail)
    console.log('\n5️⃣ Testing admin endpoints with impersonation token (should fail)...');
    try {
      const adminDashboard = await axios.get(`${API_URL}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${impersonationToken}` }
      });
      console.log('❌ SECURITY ISSUE: Admin dashboard accessible with buyer token!');
    } catch (err) {
      if (err.response?.status === 403) {
        console.log('✅ Admin dashboard correctly blocked (403 Forbidden)');
      } else {
        console.log('⚠️ Unexpected error:', err.response?.data?.error || err.message);
      }
    }

    // Step 6: Exit impersonation
    console.log('\n6️⃣ Exiting impersonation...');
    try {
      const exitResponse = await axios.post(
        `${API_URL}/admin/exit-impersonation`,
        {},
        { headers: { Authorization: `Bearer ${impersonationToken}` } }
      );
      console.log('✅ Exited impersonation successfully');
      console.log('   Restored admin user:', exitResponse.data.data.user.name);
    } catch (err) {
      console.log('❌ Exit impersonation failed:', err.response?.data?.error || err.message);
    }

    console.log('\n✅ All tests completed!');

  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data || error.message);
    if (error.response?.data) {
      console.error('Response:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testImpersonationFlow();
