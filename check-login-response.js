const axios = require('axios');
require('dotenv').config();

const API_BASE = 'http://localhost:3001/api/v1';

async function checkLogin() {
  try {
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });
    
    console.log('Login response:');
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkLogin();
