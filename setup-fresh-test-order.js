const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function setupFreshTest() {
  console.log('Setting up fresh test order...\n');

  // 1. Get users
  const { data: authUsers } = await supabase.auth.admin.listUsers();
  const buyer = authUsers.users.find(u => u.email === 'buyer@test.com');
  const seller = authUsers.users.find(u => u.email === 'seller@test.com');
  const driver = authUsers.users.find(u => u.email === 'driver@test.com');

  console.log('Users:');
  console.log('- Buyer:', buyer?.id);
  console.log('- Seller:', seller?.id);
  console.log('- Driver:', driver?.id);

  // 2. Get a product from seller
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('seller_id', seller.id)
    .limit(1);

  if (!products || products.length === 0) {
    console.log('\n✗ No products found for seller');
    return;
  }

  const product = products[0];
  console.log('\nProduct:', product.product_id, product.name);

  // 3. Create a new order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      buyer_id: buyer.id,
      seller_id: seller.id,
      total_amount: 100.00,
      status: 'PENDING'
    })
    .select()
    .single();

  if (orderError) {
    console.error('\n✗ Error creating order:', orderError);
    return;
  }

  console.log('\n✓ Order created:', order.order_id);

  // 4. Create order item
  const { error: itemError } = await supabase
    .from('order_items')
    .insert({
      order_id: order.order_id,
      product_id: product.product_id,
      quantity: 1,
      price_per_unit: 100.00
    });

  if (itemError) {
    console.error('✗ Error creating order item:', itemError);
    return;
  }

  console.log('✓ Order item created');

  console.log('\n=== TEST SCENARIO READY ===');
  console.log(`Order ID: ${order.order_id}`);
  console.log('Status: PENDING');
  console.log('\nNext steps:');
  console.log('1. Login as seller@test.com');
  console.log(`2. Confirm order ${order.order_id}`);
  console.log('3. Login as driver@test.com');
  console.log('4. Start trip');
  console.log('5. Complete delivery with OTP');
  console.log('6. Login as buyer@test.com to see OTP');
}

setupFreshTest();
