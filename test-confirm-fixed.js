const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testConfirmOrder() {
  console.log('🧪 Testing order confirmation with fixed types...\n');

  // Step 1: Find a PENDING order
  console.log('1️⃣ Finding a PENDING order...');
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('*')
    .eq('status', 'PENDING')
    .limit(1);

  if (ordersError || !orders || orders.length === 0) {
    console.log('❌ No PENDING orders found. Creating one...');
    
    // Get buyer and seller
    const { data: buyers } = await supabase.from('buyers').select('*').limit(1);
    const { data: sellers } = await supabase.from('sellers').select('*').limit(1);
    
    if (!buyers || !sellers || buyers.length === 0 || sellers.length === 0) {
      console.error('❌ No buyers or sellers found');
      return;
    }

    // Create a test order
    const { data: newOrder, error: createError } = await supabase
      .from('orders')
      .insert({
        buyer_id: buyers[0].buyer_id,
        seller_id: sellers[0].seller_id,
        status: 'PENDING',
        total_amount: 100,
        delivery_address: 'Test Address',
        delivery_latitude: 12.9716,
        delivery_longitude: 77.5946
      })
      .select()
      .single();

    if (createError) {
      console.error('❌ Error creating order:', createError);
      return;
    }

    console.log('✅ Created test order:', newOrder.order_id);
    orders[0] = newOrder;
  } else {
    console.log('✅ Found PENDING order:', orders[0].order_id);
  }

  const testOrder = orders[0];

  // Step 2: Login as seller
  console.log('\n2️⃣ Logging in as seller...');
  
  // Login with seller credentials
  const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
    email: 'seller@test.com',
    password: 'Test123!@#'
  });

  if (loginError) {
    console.error('❌ Login error:', loginError);
    return;
  }

  console.log('✅ Logged in as seller');

  // Step 3: Confirm order via API
  console.log('\n3️⃣ Confirming order via API...');
  const response = await fetch(`http://localhost:3001/api/v1/orders/${testOrder.order_id}/confirm`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${loginData.session.access_token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({})
  });

  const result = await response.json();

  if (!response.ok) {
    console.error('❌ API Error:', result);
    console.error('Status:', response.status);
    return;
  }

  console.log('✅ Order confirmed successfully!');
  console.log('📦 Order:', result.data.order);
  console.log('🚚 Shipment:', result.data.shipment);

  // Step 4: Verify shipment was created
  console.log('\n4️⃣ Verifying shipment in database...');
  const { data: shipment, error: shipmentError } = await supabase
    .from('shipments')
    .select('*')
    .eq('order_id', testOrder.order_id)
    .single();

  if (shipmentError) {
    console.error('❌ Shipment not found:', shipmentError);
    return;
  }

  console.log('✅ Shipment verified in database!');
  console.log('   Shipment ID:', shipment.shipment_id);
  console.log('   Driver ID:', shipment.driver_id);
  console.log('   Status:', shipment.status);
  console.log('   Pickup:', shipment.pickup_address);
  console.log('   Drop:', shipment.drop_address);

  console.log('\n🎉 TEST PASSED! Order confirmation with auto-shipment creation works!');
}

testConfirmOrder().catch(console.error);
