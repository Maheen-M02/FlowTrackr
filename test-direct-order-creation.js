require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testDirectOrderCreation() {
  console.log('Testing direct order creation...\n');

  const buyerId = '69ade65a-2943-48d6-8497-61cb112471a1'; // Test Buyer
  const sellerId = '0cc2d486-fcc8-4f92-ae83-eeada1d04a3a'; // Test Seller
  const productId = 30;

  try {
    // Step 1: Create order
    console.log('1. Creating order...');
    const { data: order, error: orderError } = await client
      .from('orders')
      .insert({
        buyer_id: buyerId,
        seller_id: sellerId,
        status: 'PENDING',
        total_amount: 56
      })
      .select()
      .single();

    if (orderError) {
      console.error('❌ Order creation failed:', orderError);
      return;
    }

    console.log('✅ Order created:', order);
    console.log('   order_id:', order.order_id, '(type:', typeof order.order_id, ')');

    // Step 2: Create order items
    console.log('\n2. Creating order items...');
    const { data: items, error: itemsError } = await client
      .from('order_items')
      .insert({
        order_id: order.order_id,
        product_id: productId,
        quantity: 2,
        price_per_unit: 28
      })
      .select();

    if (itemsError) {
      console.error('❌ Order items creation failed:', itemsError);
      
      // Try to clean up the order
      await client.from('orders').delete().eq('order_id', order.order_id);
      return;
    }

    console.log('✅ Order items created:', items);

    console.log('\n✅ SUCCESS! Order creation works.');
    console.log('Order ID:', order.order_id);

  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

testDirectOrderCreation();
