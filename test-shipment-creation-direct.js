const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY  // Use anon key to test RLS
);

async function testShipmentCreationDirect() {
  try {
    console.log('Testing shipment creation with RLS...\n');

    // Get a pending order
    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .eq('status', 'PENDING')
      .limit(1)
      .single();

    if (!order) {
      console.log('No pending orders');
      return;
    }

    console.log('Using order:', order.order_id);

    // Try to create shipment (this will test RLS policies)
    const shipmentData = {
      order_id: order.order_id,
      driver_id: 1,
      pickup_address: 'Test Pickup',
      drop_address: 'Test Drop',
      pickup_lat: 0,
      pickup_lng: 0,
      drop_lat: 0,
      drop_lng: 0,
      status: 'CREATED'
    };

    console.log('Attempting to create shipment...');
    console.log('Data:', JSON.stringify(shipmentData, null, 2));

    const { data: shipment, error } = await supabase
      .from('shipments')
      .insert(shipmentData)
      .select()
      .single();

    if (error) {
      console.error('\n❌ Failed!');
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', error.details);
      console.error('Error hint:', error.hint);
      
      if (error.code === '42501') {
        console.log('\n💡 This is an RLS (Row Level Security) policy error');
        console.log('The "System can insert shipments" policy might not be working');
        console.log('Check if the policy allows INSERT without authentication');
      }
    } else {
      console.log('\n✅ Success!');
      console.log('Shipment:', shipment);
      
      // Clean up
      await supabase
        .from('shipments')
        .delete()
        .eq('shipment_id', shipment.shipment_id);
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testShipmentCreationDirect();
