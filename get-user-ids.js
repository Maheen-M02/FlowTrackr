require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function getUserIds() {
  const { data, error } = await client
    .from('app_users')
    .select('user_id, email, role')
    .in('email', ['buyer@test.com', 'seller@test.com', 'driver@test.com']);

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log('Test users:');
  data.forEach(user => {
    console.log(`${user.role}: ${user.email}`);
    console.log(`  user_id: ${user.user_id}\n`);
  });
}

getUserIds();
