const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api/v1';

async function testAdminPerformance() {
  console.log('🧪 Testing Admin Dashboard Performance\n');

  try {
    // Login as admin
    console.log('1️⃣ Logging in as admin...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'Test123!@#'
    });

    const token = loginResponse.data.token;
    console.log('✅ Login successful\n');

    // Test 1: First request (no cache)
    console.log('2️⃣ First dashboard request (no cache)...');
    const start1 = Date.now();
    await axios.get(`${BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const time1 = Date.now() - start1;
    console.log(`✅ Completed in ${time1}ms\n`);

    // Test 2: Second request (server cache)
    console.log('3️⃣ Second dashboard request (server cache)...');
    const start2 = Date.now();
    await axios.get(`${BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const time2 = Date.now() - start2;
    console.log(`✅ Completed in ${time2}ms\n`);

    // Test 3: Third request (server cache)
    console.log('4️⃣ Third dashboard request (server cache)...');
    const start3 = Date.now();
    await axios.get(`${BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const time3 = Date.now() - start3;
    console.log(`✅ Completed in ${time3}ms\n`);

    // Results
    console.log('📊 Performance Results:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`First request (no cache):    ${time1}ms`);
    console.log(`Second request (cached):     ${time2}ms`);
    console.log(`Third request (cached):      ${time3}ms`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Average cached response:     ${Math.round((time2 + time3) / 2)}ms`);
    console.log(`Performance improvement:     ${Math.round((1 - (time2 + time3) / 2 / time1) * 100)}%`);
    console.log('\n✅ Performance test completed!');

    if (time1 < 300) {
      console.log('\n🎉 Excellent! Parallel queries are working!');
    }
    if (time2 < 50 && time3 < 50) {
      console.log('🎉 Excellent! Server-side caching is working!');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testAdminPerformance();
