const axios = require('axios');

const API_URL = 'http://localhost:3001/api/v1';

async function debugImpersonationStorage() {
  console.log('🔍 Debugging Impersonation Storage\n');

  try {
    // Step 1: Login as admin
    console.log('1️⃣ Logging in as admin...');
    const adminLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'Test123!@#'
    });
    
    const adminToken = adminLogin.data.data.token;
    const adminUser = adminLogin.data.data.user;
    console.log('Admin User Object:', JSON.stringify(adminUser, null, 2));
    console.log('');

    // Step 2: Get a buyer to impersonate
    console.log('2️⃣ Getting buyer user...');
    const usersResponse = await axios.get(`${API_URL}/admin/users?role=BUYER&limit=1`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    const buyerFromList = usersResponse.data.data.users[0];
    console.log('Buyer from list:', JSON.stringify(buyerFromList, null, 2));
    console.log('');

    // Step 3: Impersonate
    console.log('3️⃣ Impersonating buyer...');
    const impersonateResponse = await axios.post(
      `${API_URL}/admin/impersonate/${buyerFromList.user_id}`,
      {},
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    
    const impersonatedUser = impersonateResponse.data.data.user;
    console.log('Impersonated User Object:', JSON.stringify(impersonatedUser, null, 2));
    console.log('');

    // Step 4: Compare structures
    console.log('4️⃣ Comparing user object structures...');
    console.log('Admin user keys:', Object.keys(adminUser));
    console.log('Impersonated user keys:', Object.keys(impersonatedUser));
    console.log('');
    console.log('Admin user role:', adminUser.role);
    console.log('Impersonated user role:', impersonatedUser.role);
    console.log('');

    // Step 5: Simulate what would be stored in localStorage
    console.log('5️⃣ What would be stored in localStorage:');
    console.log('localStorage.setItem("user", JSON.stringify(impersonatedUser))');
    console.log('Stored value:', JSON.stringify(impersonatedUser));

  } catch (error) {
    console.error('\n❌ Error:', error.response?.data || error.message);
  }
}

debugImpersonationStorage();
