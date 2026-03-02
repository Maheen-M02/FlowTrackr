require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSchema() {
  // Try to get a sample order_item to see the structure
  const { data, error } = await client
    .from('order_items')
    .select('*')
    .limit(1);

  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Sample order_item:', JSON.stringify(data, null, 2));
  }

  // Also check products to see product_id type
  const { data: products, error: prodError } = await client
    .from('products')
    .select('product_id, name')
    .limit(1);

  if (prodError) {
    console.error('Products Error:', prodError);
  } else {
    console.log('\nSample product:', JSON.stringify(products, null, 2));
    console.log('product_id type:', typeof products[0]?.product_id);
  }
}

checkSchema();
