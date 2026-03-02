require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSchema() {
  console.log('Checking orders and order_items schema...\n');

  // Check orders table
  const { data: orders, error: ordersError } = await client
    .from('orders')
    .select('*')
    .limit(1);

  if (ordersError) {
    console.error('Orders error:', ordersError);
  } else if (orders && orders.length > 0) {
    console.log('Sample order:', orders[0]);
    console.log('order_id type:', typeof orders[0].order_id);
  } else {
    console.log('No orders found');
  }

  // Check order_items table
  const { data: items, error: itemsError } = await client
    .from('order_items')
    .select('*')
    .limit(1);

  if (itemsError) {
    console.error('\nOrder items error:', itemsError);
  } else if (items && items.length > 0) {
    console.log('\nSample order_item:', items[0]);
    console.log('order_id type:', typeof items[0].order_id);
    console.log('product_id type:', typeof items[0].product_id);
  } else {
    console.log('\nNo order items found');
  }
}

checkSchema();
