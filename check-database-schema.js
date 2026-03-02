/**
 * Check database schema to understand the actual column types
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function checkSchema() {
  console.log('🔍 Checking Database Schema...\n');

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // Check orders table schema
  console.log('📋 Checking orders table schema...');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT column_name, data_type, udt_name
        FROM information_schema.columns
        WHERE table_name = 'orders'
        ORDER BY ordinal_position
      `,
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else {
      console.log('Orders table columns:');
      data.forEach(col => {
        console.log(`  - ${col.column_name}: ${col.data_type} (${col.udt_name})`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Check the actual function definition
  console.log('\n📋 Checking execute_sql function definition...');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT pg_get_functiondef(oid) as definition
        FROM pg_proc
        WHERE proname = 'execute_sql'
      `,
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else if (data && data.length > 0) {
      console.log('Function definition:');
      console.log(data[0].definition.substring(0, 500) + '...');
      
      // Check if it has quote_literal
      if (data[0].definition.includes('quote_literal')) {
        console.log('\n⚠️  WARNING: Function still uses quote_literal!');
        console.log('The SQL fix was NOT applied correctly.');
      } else if (data[0].definition.includes("'''' ||")) {
        console.log('\n✅ Function uses correct quoting method!');
      }
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  console.log('\n✅ Schema check complete!');
}

checkSchema();
