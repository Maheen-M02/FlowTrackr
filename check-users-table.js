/**
 * Check users table to see what ID type it uses
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function checkUsersTable() {
  console.log('🔍 Checking Users Table...\n');

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // Check users table schema
  console.log('📋 Checking users table schema...');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT column_name, data_type, udt_name
        FROM information_schema.columns
        WHERE table_name = 'users'
        ORDER BY ordinal_position
      `,
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else {
      console.log('Users table columns:');
      data.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type} (${col.udt_name})`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Check actual user IDs
  console.log('\n📋 Checking actual user IDs...');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `SELECT user_id, email, role FROM users LIMIT 5`,
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else {
      console.log('Sample users:');
      data.forEach(user => {
        console.log(`  - ID: ${user.user_id} (${typeof user.user_id}) | Email: ${user.email} | Role: ${user.role}`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  console.log('\n✅ Check complete!');
  console.log('\n💡 DIAGNOSIS:');
  console.log('If user_id is a number (bigint), then orders table is correct.');
  console.log('If user_id is a UUID string, then orders table needs to be altered.');
}

checkUsersTable();
