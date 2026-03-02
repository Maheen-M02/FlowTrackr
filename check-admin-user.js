const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkAdminUser() {
  console.log('🔍 Checking for admin user...\n');

  try {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .eq('email', 'admin@test.com')
      .single();

    if (error) {
      console.log('❌ Error:', error.message);
      return;
    }

    if (data) {
      console.log('✅ Admin user found:');
      console.log('   ID:', data.user_id);
      console.log('   Email:', data.email);
      console.log('   Name:', data.name);
      console.log('   Role:', data.role);
      console.log('   Active:', data.is_active);
      console.log('   Password Hash exists:', !!data.password_hash);
    } else {
      console.log('❌ Admin user not found');
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

checkAdminUser();
