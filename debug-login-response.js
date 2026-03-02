const axios = require('axios');

async function debugLogin() {
  try {
    const loginRes = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'driver@test.com',
      password: 'Test123!@#'
    });
    
    console.log('Full login response:');
    console.log(JSON.stringify(loginRes.data, null, 2));

  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

debugLogin();
