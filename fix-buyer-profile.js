const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function fixBuyerProfile() {
  console.log('Fixing buyer profile...');

  // Get buyer from auth
  const { data: authUsers } = await supabase.auth.admin.listUsers();
  const buyer = authUsers.users.find(u => u.email === 'buyer@test.com');

  if (!buyer) {
    console.log('Buyer not found in auth');
    return;
  }

  console.log('Found buyer:', buyer.id);

  // Create app_users record
  const { data, error } = await supabase
    .from('app_users')
    .insert({
      user_id: buyer.id,
      email: 'buyer@test.com',
      role: 'BUYER',
      full_name: 'Test Buyer'
    })
    .select();

  if (error) {
    console.error('Error creating profile:', error);
  } else {
    console.log('✓ Profile created:', data);
  }
}

fixBuyerProfile();
