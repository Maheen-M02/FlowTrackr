/**
 * Test driver login
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY; // Use anon key for login

const supabase = createClient(supabaseUrl, supabaseKey);

async function testLogin() {
  console.log('Testing driver login...\n');
  
  const email = 'driver@test.com';
  const password = 'Test123!@#';
  
  try {
    console.log(`Attempting to login with: ${email}`);
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      console.error('\n❌ Login failed:');
      console.error('Error:', error.message);
      console.error('Status:', error.status);
      console.error('Full error:', JSON.stringify(error, null, 2));
      return;
    }
    
    console.log('\n✅ Login successful!');
    console.log('\nUser info:');
    console.log('- ID:', data.user.id);
    console.log('- Email:', data.user.email);
    console.log('- Email confirmed:', data.user.email_confirmed_at ? 'Yes' : 'No');
    
    console.log('\nSession info:');
    console.log('- Access token:', data.session.access_token.substring(0, 50) + '...');
    console.log('- Expires at:', new Date(data.session.expires_at * 1000).toISOString());
    
    // Now test the backend login endpoint
    console.log('\n\nTesting backend /auth/login endpoint...');
    const axios = require('axios');
    
    const response = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email,
      password,
    });
    
    console.log('\n✅ Backend login successful!');
    console.log('Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testLogin();
