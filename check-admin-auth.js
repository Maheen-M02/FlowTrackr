const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkAdminAuth() {
  console.log('🔍 Checking admin user in Supabase Auth...\n');

  const adminUserId = 'be181e8d-26ac-4ab0-8f1e-7e9749a7d7a1';

  try {
    // Check in Supabase Auth
    const { data: authUser, error: authError } = await supabase.auth.admin.getUserById(adminUserId);

    if (authError) {
      console.log('❌ Error fetching from Supabase Auth:', authError.message);
      console.log('\n⚠️  Admin user does NOT exist in Supabase Auth');
      console.log('   This means the user cannot login.');
      console.log('\n💡 Solution: Create the admin user in Supabase Auth');
      console.log('   You can do this via Supabase Dashboard > Authentication > Users');
      console.log('   Or wait for network connectivity to run: node create-admin-user.js');
      return;
    }

    if (authUser && authUser.user) {
      console.log('✅ Admin user found in Supabase Auth:');
      console.log('   ID:', authUser.user.id);
      console.log('   Email:', authUser.user.email);
      console.log('   Created:', authUser.user.created_at);
      console.log('   Email Confirmed:', authUser.user.email_confirmed_at ? 'Yes' : 'No');
      
      // Check in app_users table
      const { data: appUser, error: appError } = await supabase
        .from('app_users')
        .select('*')
        .eq('user_id', adminUserId)
        .single();

      if (appError) {
        console.log('\n❌ Error fetching from app_users:', appError.message);
      } else if (appUser) {
        console.log('\n✅ Admin user found in app_users table:');
        console.log('   Name:', appUser.name);
        console.log('   Role:', appUser.role);
        console.log('   Active:', appUser.is_active);
        
        console.log('\n✅ Admin user is properly configured!');
        console.log('   You can login with:');
        console.log('   Email: admin@test.com');
        console.log('   Password: Test123!@#');
      }
    } else {
      console.log('❌ Admin user NOT found in Supabase Auth');
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

checkAdminAuth();
