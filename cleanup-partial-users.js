/**
 * Cleanup script to remove partially created test users
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

async function cleanup() {
  console.log('🧹 Cleaning up partial test users...\n');

  const testEmails = ['buyer@test.com', 'seller@test.com', 'driver@test.com'];

  try {
    // Get all users
    const { data: users } = await supabase.auth.admin.listUsers();
    
    for (const email of testEmails) {
      const user = users.users.find(u => u.email === email);
      
      if (user) {
        console.log(`🗑️  Deleting user: ${email} (${user.id})`);
        
        // Delete from auth
        const { error } = await supabase.auth.admin.deleteUser(user.id);
        
        if (error) {
          console.log(`   ⚠️  Error deleting auth user: ${error.message}`);
        } else {
          console.log(`   ✅ Deleted from auth.users`);
        }
      } else {
        console.log(`   ℹ️  User ${email} not found`);
      }
    }

    console.log('\n✨ Cleanup complete! You can now run create-users-automated.js\n');

  } catch (error) {
    console.error('❌ Error during cleanup:', error.message);
    process.exit(1);
  }
}

cleanup();
