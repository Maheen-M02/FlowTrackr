/**
 * List all tables in the database
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function listTables() {
  console.log('🔍 Listing All Tables...\n');

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // List all tables in public schema
  console.log('📋 Tables in public schema:');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
        ORDER BY table_name
      `,
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else {
      data.forEach(table => {
        console.log(`  - ${table.table_name}`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Check if there's a user_profiles or app_users table
  console.log('\n📋 Looking for user-related tables...');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name LIKE '%user%'
        ORDER BY table_name
      `,
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else if (data.length > 0) {
      console.log('User-related tables found:');
      data.forEach(table => {
        console.log(`  - ${table.table_name}`);
      });
    } else {
      console.log('No user-related tables found in public schema');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  console.log('\n✅ Complete!');
}

listTables();
