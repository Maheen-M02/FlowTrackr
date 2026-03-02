require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testExecuteSQL() {
  console.log('Testing execute_sql RPC function...\n');

  // Test 1: Simple SELECT
  console.log('Test 1: Simple SELECT');
  const { data: data1, error: error1 } = await client.rpc('execute_sql', {
    query: 'SELECT 1 as test',
    params: []
  });

  if (error1) {
    console.error('❌ Error:', error1);
  } else {
    console.log('✅ Result:', data1);
  }

  // Test 2: INSERT with RETURNING
  console.log('\nTest 2: INSERT with params');
  const { data: data2, error: error2 } = await client.rpc('execute_sql', {
    query: 'INSERT INTO order_items (order_id, product_id, quantity, price_per_unit) VALUES ($1, $2, $3, $4) RETURNING *',
    params: [3, 30, 1, 28]
  });

  if (error2) {
    console.error('❌ Error:', error2);
    console.error('   Code:', error2.code);
    console.error('   Message:', error2.message);
    console.error('   Details:', error2.details);
  } else {
    console.log('✅ Result:', data2);
  }
}

testExecuteSQL();
