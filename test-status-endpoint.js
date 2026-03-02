const axios = require('axios');

async function testStatusEndpoint() {
  try {
    // First login as driver to get token
    console.log('1. Logging in as driver...');
    const loginRes = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'driver@test.com',
      password: 'Test123!@#'
    });
    
    const token = loginRes.data.data.token;
    console.log('✓ Login successful, token:', token.substring(0, 20) + '...');

    // Test the status endpoint
    console.log('\n2. Testing GET /api/v1/shipments/12/status...');
    const statusRes = await axios.get('http://localhost:3001/api/v1/shipments/12/status', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✓ Status endpoint works!');
    console.log('Response:', statusRes.data);

  } catch (error) {
    if (error.response) {
      console.error('✗ Error:', error.response.status, error.response.data);
    } else {
      console.error('✗ Error:', error.message);
    }
  }
}

testStatusEndpoint();
