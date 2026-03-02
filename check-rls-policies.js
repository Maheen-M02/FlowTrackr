/**
 * Check RLS policies on orders table
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkRLS() {
  console.log('🔍 Checking RLS policies on orders table...\n');

  try {
    // Check if RLS is enabled
    const { data: tables, error: tablesError } = await supabase
      .from('pg_tables')
      .select('*')
      .eq('tablename', 'orders');

    if (tablesError) {
      console.error('Error checking tables:', tablesError);
    }

    // Try to query policies
    const { data: policies, error: policiesError } = await supabase.rpc('execute_sql', {
      query: `
        SELECT 
          schemaname,
          tablename,
          policyname,
          permissive,
          roles,
          cmd,
          qual,
          with_check
        FROM pg_policies 
        WHERE tablename IN ('orders', 'order_items', 'products', 'inventory')
        ORDER BY tablename, policyname;
      `
    });

    if (policiesError) {
      console.log('⚠️  Could not query policies (this is expected if execute_sql is broken)');
      console.log('   Error:', policiesError.message);
    } else if (policies && policies.length > 0) {
      console.log('📋 Found RLS policies:');
      policies.forEach(p => {
        console.log(`   - ${p.tablename}.${p.policyname} (${p.cmd})`);
      });
    } else {
      console.log('ℹ️  No policies found or RLS not enabled');
    }

    console.log('\n💡 SOLUTION: Disable RLS or add proper policies');
    console.log('\nRun this SQL in Supabase SQL Editor:\n');
    console.log('-- Disable RLS on orders and order_items tables');
    console.log('ALTER TABLE orders DISABLE ROW LEVEL SECURITY;');
    console.log('ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;');
    console.log('ALTER TABLE products DISABLE ROW LEVEL SECURITY;');
    console.log('ALTER TABLE inventory DISABLE ROW LEVEL SECURITY;');
    console.log('\n-- OR create permissive policies:');
    console.log('ALTER TABLE orders ENABLE ROW LEVEL SECURITY;');
    console.log('CREATE POLICY "Allow all operations" ON orders FOR ALL USING (true) WITH CHECK (true);');
    console.log('ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;');
    console.log('CREATE POLICY "Allow all operations" ON order_items FOR ALL USING (true) WITH CHECK (true);');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkRLS();
