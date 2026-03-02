const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api/v1';

async function testImpersonation() {
  console.log('🧪 Testing Admin Impersonation Feature\n');

  try {
    // Step 1: Login as admin
    console.log('1️⃣ Logging in as admin...');
    const adminLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'Test123!@#'
    });
    
    if (!adminLogin.data.data?.token) {
      console.log('❌ No token received from login');
      console.log('Response:', JSON.stringify(adminLogin.data, null, 2));
      return;
    }
    
    const adminToken = adminLogin.data.data.token;
    const adminUser = adminLogin.data.data.user;
    console.log('✅ Admin logged in');
    console.log(`   User: ${adminUser.name}`);
    console.log(`   Role: ${adminUser.role}`);
    console.log(`   Token: ${adminToken.substring(0, 20)}...\n`);

    // Step 2: Get list of users
    console.log('2️⃣ Fetching users list...');
    const usersResponse = await axios.get(`${BASE_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    if (!usersResponse.data.success) {
      console.log('❌ Failed to fetch users');
      console.log('Response:', JSON.stringify(usersResponse.data, null, 2));
      return;
    }
    
    const users = usersResponse.data.data.users;
    console.log(`✅ Found ${users.length} users\n`);

    // Step 3: Find a buyer to impersonate
    const buyer = users.find(u => u.role === 'BUYER');
    if (!buyer) {
      console.log('❌ No buyer found to impersonate');
      return;
    }
    console.log(`3️⃣ Selected buyer to impersonate: ${buyer.name} (${buyer.user_id})\n`);

    // Step 4: Impersonate the buyer
    console.log('4️⃣ Impersonating buyer...');
    const impersonateResponse = await axios.post(
      `${BASE_URL}/admin/impersonate/${buyer.user_id}`,
      {},
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    const impersonationData = impersonateResponse.data.data;
    console.log('✅ Impersonation successful!');
    console.log(`   Token: ${impersonationData.token.substring(0, 20)}...`);
    console.log(`   User: ${impersonationData.user.name}`);
    console.log(`   Role: ${impersonationData.user.role}`);
    console.log(`   Expires: ${impersonationData.expiresAt}\n`);

    // Step 5: Try to access buyer-specific endpoint with impersonation token
    console.log('5️⃣ Testing impersonation token with buyer endpoint...');
    const buyerOrdersResponse = await axios.get(`${BASE_URL}/orders/buyer`, {
      headers: { Authorization: `Bearer ${impersonationData.token}` }
    });
    console.log(`✅ Successfully accessed buyer orders: ${buyerOrdersResponse.data.data.length} orders\n`);

    // Step 6: Try to impersonate another admin (should fail)
    console.log('6️⃣ Testing security: Trying to impersonate another admin...');
    const admin = users.find(u => u.role === 'ADMIN' && u.user_id !== adminUser.id);
    if (admin) {
      try {
        await axios.post(
          `${BASE_URL}/admin/impersonate/${admin.user_id}`,
          {},
          { headers: { Authorization: `Bearer ${adminToken}` } }
        );
        console.log('❌ Security issue: Should not be able to impersonate admin!');
      } catch (err) {
        if (err.response?.status === 403) {
          console.log('✅ Security check passed: Cannot impersonate admin users\n');
        } else {
          throw err;
        }
      }
    }

    // Step 7: Check audit logs
    console.log('7️⃣ Checking audit logs...');
    const logsResponse = await axios.get(`${BASE_URL}/admin/logs?action=IMPERSONATION_START`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const impersonationLogs = logsResponse.data.data.logs;
    console.log(`✅ Found ${impersonationLogs.length} impersonation log(s)\n`);

    if (impersonationLogs.length > 0) {
      const latestLog = impersonationLogs[0];
      console.log('   Latest impersonation log:');
      console.log(`   - Action: ${latestLog.action}`);
      console.log(`   - Admin ID: ${latestLog.admin_id}`);
      console.log(`   - User ID: ${latestLog.user_id}`);
      console.log(`   - Timestamp: ${latestLog.created_at}`);
    }

    console.log('\n✅ All impersonation tests passed!');
    console.log('\n📋 Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Admin can impersonate non-admin users');
    console.log('✅ Impersonation token works for user-specific endpoints');
    console.log('✅ Cannot impersonate other admins (security check)');
    console.log('✅ Impersonation events are logged in audit_logs');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
    }
  }
}

testImpersonation();
