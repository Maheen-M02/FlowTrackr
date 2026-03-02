/**
 * Check app_users table schema and data
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function checkAppUsers() {
  console.log('🔍 Checking app_users Table...\n');

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // Check schema
  console.log('📋 app_users table schema:');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT column_name, data_type, udt_name
        FROM information_schema.columns
        WHERE table_name = 'app_users'
        ORDER BY ordinal_position
      `,
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else {
      data.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type} (${col.udt_name})`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Check actual data
  console.log('\n📋 Sample app_users data:');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `SELECT * FROM app_users LIMIT 3`,
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else {
      console.log(`Found ${data.length} users:`);
      data.forEach(user => {
        console.log(`  - user_id: ${user.user_id} (type: ${typeof user.user_id})`);
        console.log(`    email: ${user.email}`);
        console.log(`    role: ${user.role}`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  console.log('\n✅ Complete!');
  console.log('\n💡 DIAGNOSIS:');
  console.log('The orders table has bigint IDs, but we need to check if app_users uses bigint or UUID.');
  console.log('If app_users.user_id is UUID, we need to alter the orders table.');
  console.log('If app_users.user_id is bigint, the backend code needs to be updated.');
}

checkAppUsers();
