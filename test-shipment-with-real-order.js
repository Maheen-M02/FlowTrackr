const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testShipmentWithRealOrder() {
  try {
    console.log('Testing shipment creation with real order...\n');

    // Get a pending order
    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .eq('status', 'PENDING')
      .limit(1)
      .single();

    if (!order) {
      console.log('❌ No pending orders found');
      return;
    }

    console.log('Using order:', order.order_id);
    console.log('Order status:', order.status);
    console.log();

    // Try to create shipment
    const testData = {
      order_id: order.order_id,
      driver_id: 1,  // Integer driver_id
      pickup_address: 'Test Pickup Address',
      drop_address: 'Test Drop Address',
      pickup_lat: 0.0,
      pickup_lng: 0.0,
      drop_lat: 0.0,
      drop_lng: 0.0,
      status: 'CREATED'
    };

    console.log('Attempting to insert shipment:', JSON.stringify(testData, null, 2));

    const { data: shipment, error } = await supabase
      .from('shipments')
      .insert(testData)
      .select()
      .single();

    if (error) {
      console.error('\n❌ Insert failed!');
      console.error('Error:', error.message);
      console.error('Code:', error.code);
    } else {
      console.log('\n✅ Shipment created successfully!');
      console.log('Shipment:', JSON.stringify(shipment, null, 2));
      
      // Clean up
      await supabase
        .from('shipments')
        .delete()
        .eq('shipment_id', shipment.shipment_id);
      console.log('\n✅ Test shipment cleaned up');
      console.log('\n🎉 DATABASE FIX VERIFIED - Ready to test order confirmation!');
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testShipmentWithRealOrder();
