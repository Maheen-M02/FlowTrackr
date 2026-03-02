/**
 * Debug orders query to see what's failing
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function debugOrdersQuery() {
  console.log('🔍 Debugging Orders Query...\n');

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // Test 1: Check if orders table exists
  console.log('📋 Test 1: Checking if orders table exists...');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'orders'",
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else if (data && data.length > 0) {
      console.log('✅ Orders table exists');
    } else {
      console.log('❌ Orders table does NOT exist');
      console.log('\n💡 You need to create the orders table first!');
      console.log('Check DATABASE_SETUP.md for instructions');
      return;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    return;
  }

  // Test 2: Try to query orders
  console.log('\n📋 Test 2: Trying to query orders...');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: 'SELECT * FROM orders LIMIT 1',
      params: []
    });

    if (error) {
      console.log('❌ Error querying orders:', error.message);
      console.log('Error details:', error);
    } else {
      console.log('✅ Orders query works!');
      console.log('Result:', data);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Test 3: Try with parameterized query (like the backend does)
  console.log('\n📋 Test 3: Testing parameterized query...');
  const testUserId = '00000000-0000-0000-0000-000000000001';
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: 'SELECT * FROM orders WHERE buyer_id = $1',
      params: [testUserId]
    });

    if (error) {
      console.log('❌ Error with parameterized query:', error.message);
      console.log('Error details:', error);
    } else {
      console.log('✅ Parameterized query works!');
      console.log('Result count:', data ? data.length : 0);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Test 4: Check shipments table
  console.log('\n📋 Test 4: Checking shipments table...');
  try {
    const { data, error } = await supabase.rpc('execute_sql', {
      query: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'shipments'",
      params: []
    });

    if (error) {
      console.log('❌ Error:', error.message);
    } else if (data && data.length > 0) {
      console.log('✅ Shipments table exists');
    } else {
      console.log('❌ Shipments table does NOT exist');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  console.log('\n✅ Debug complete!');
}

debugOrdersQuery();
