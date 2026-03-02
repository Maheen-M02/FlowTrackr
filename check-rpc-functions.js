/**
 * Check if RPC functions exist in Supabase
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkRPCFunctions() {
  console.log('🔍 Checking RPC Functions\n');

  const productId = '30'; // String as expected by RPC
  const quantity = 1;

  // Test 1: reserve_inventory
  console.log('1️⃣ Testing reserve_inventory RPC...');
  try {
    const { data, error } = await supabase.rpc('reserve_inventory', {
      p_product_id: productId,
      p_quantity: quantity
    });

    if (error) {
      console.error('   ❌ reserve_inventory failed:', error.message);
      console.error('   Error code:', error.code);
      console.error('   Error hint:', error.hint);
      
      if (error.code === '42883' || error.message.includes('does not exist')) {
        console.log('\n   💡 RPC function does not exist!');
        console.log('   Run this migration: migrations/001_inventory_rpc_functions.sql');
      }
    } else {
      console.log('   ✅ reserve_inventory works:', data);
    }
  } catch (error) {
    console.error('   ❌ Unexpected error:', error.message);
  }

  // Test 2: Check if function exists in database
  console.log('\n2️⃣ Checking if functions exist in database...');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT 
          proname as function_name,
          pg_get_function_arguments(oid) as arguments
        FROM pg_proc
        WHERE proname IN ('reserve_inventory', 'release_inventory', 'deduct_inventory')
        ORDER BY proname;
      `
    });

    if (error) {
      console.log('   ⚠️  Could not query functions (execute_sql may be broken)');
      console.log('   Error:', error.message);
    } else if (data && data.length > 0) {
      console.log('   ✅ Found functions:');
      data.forEach(fn => {
        console.log(`      - ${fn.function_name}(${fn.arguments})`);
      });
    } else {
      console.log('   ❌ No inventory RPC functions found!');
    }
  } catch (error) {
    console.log('   ⚠️  Could not check:', error.message);
  }

  console.log('\n💡 SOLUTION:');
  console.log('   If RPC functions are missing, run:');
  console.log('   node run-migration-001.js');
  console.log('\n   Or manually run the SQL from:');
  console.log('   migrations/001_inventory_rpc_functions.sql');
}

checkRPCFunctions();
