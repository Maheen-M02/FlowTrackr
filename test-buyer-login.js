const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function testLogin() {
  console.log('Testing buyer login...');
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'buyer@test.com',
    password: 'Test123!@#'
  });

  if (error) {
    console.error('✗ Login failed:', error.message);
  } else {
    console.log('✓ Login successful!');
    console.log('User:', data.user.email);
    console.log('Session:', data.session ? 'Created' : 'None');
  }
}

testLogin();
