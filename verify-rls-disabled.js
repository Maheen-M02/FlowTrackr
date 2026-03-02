const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function verifyRLS() {
  console.log('=== Verifying RLS Status ===\n');

  try {
    // Check RLS status for all tables
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT 
          schemaname,
          tablename, 
          rowsecurity as rls_enabled
        FROM pg_tables 
        WHERE schemaname = 'public'
        ORDER BY tablename;
      `
    });

    if (error) {
      console.error('Error checking RLS:', error);
      return;
    }

    console.log('RLS Status for all tables:');
    console.table(data);

    const tablesWithRLS = data.filter(t => t.rls_enabled);
    if (tablesWithRLS.length > 0) {
      console.log('\n⚠️  Tables still have RLS enabled:');
      tablesWithRLS.forEach(t => console.log(`  - ${t.tablename}`));
    } else {
      console.log('\n✓ All tables have RLS disabled');
    }

  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

verifyRLS();
