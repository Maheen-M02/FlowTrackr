require('dotenv').config();
const axios = require('axios');

const API_URL = 'http://localhost:3001/api/v1';

async function decodeToken() {
  // Login as buyer
  const loginRes = await axios.post(`${API_URL}/auth/login`, {
    email: 'buyer@test.com',
    password: 'Test123!@#'
  });

  const token = loginRes.data.data.token;
  const user = loginRes.data.data.user;

  console.log('Login response user:', JSON.stringify(user, null, 2));
  console.log('\nToken (first 50 chars):', token.substring(0, 50) + '...');

  // Decode JWT (simple base64 decode of payload)
  const parts = token.split('.');
  if (parts.length === 3) {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
    console.log('\nJWT Payload:', JSON.stringify(payload, null, 2));
  }
}

decodeToken().catch(console.error);
