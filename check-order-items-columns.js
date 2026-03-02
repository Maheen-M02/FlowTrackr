require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkColumns() {
  // Try to insert a test row to see what columns are expected
  const { data, error } = await client
    .from('order_items')
    .insert({
      order_id: 999999, // Non-existent order
      product_id: 1,
      quantity: 1
    })
    .select();

  console.log('Attempt to insert minimal order_item:');
  if (error) {
    console.log('Error:', error.message);
    console.log('Code:', error.code);
    console.log('Details:', error.details);
  } else {
    console.log('Success (unexpected):', data);
  }
}

checkColumns();
