const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSchema() {
  console.log('🔍 Checking app_users schema...\n');

  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'app_users'
        ORDER BY ordinal_position;
      `
    });

    if (error) {
      console.error('❌ Error:', error);
      return;
    }

    console.log('app_users columns:');
    data.forEach(col => {
      console.log(`  - ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    // Get sample data
    const { data: users, error: usersError } = await supabase
      .from('app_users')
      .select('*')
      .limit(3);

    if (usersError) {
      console.error('\n❌ Error fetching users:', usersError);
    } else {
      console.log('\nSample users:');
      users?.forEach(u => console.log('  ', JSON.stringify(u, null, 2)));
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkSchema();
