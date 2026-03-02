const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testOrderConfirm() {
  try {
    console.log('Testing order confirmation...\n');

    // Check order 21
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('order_id', 21)
      .single();

    if (orderError) {
      console.error('Error fetching order:', orderError);
      return;
    }

    if (!order) {
      console.log('❌ Order 21 not found');
      return;
    }

    console.log('Order 21:');
    console.log('- Status:', order.status);
    console.log('- Buyer ID:', order.buyer_id);
    console.log('- Seller ID:', order.seller_id);
    console.log('- Total Amount:', order.total_amount);
    console.log('- Delivery Address:', order.delivery_address || 'Not set');
    console.log();

    // Check available drivers
    const { data: drivers, error: driversError } = await supabase
      .from('drivers')
      .select('*')
      .eq('status', 'AVAILABLE');

    if (driversError) {
      console.error('Error fetching drivers:', driversError);
      return;
    }

    console.log(`Available drivers: ${drivers?.length || 0}`);
    if (drivers && drivers.length > 0) {
      console.log('First available driver:', drivers[0].driver_id);
      console.log('- User ID:', drivers[0].user_id);
      console.log('- Vehicle:', drivers[0].vehicle_number);
      console.log('- Status:', drivers[0].status);
    } else {
      console.log('❌ No available drivers!');
    }
    console.log();

    // Check if shipment already exists for this order
    const { data: existingShipment } = await supabase
      .from('shipments')
      .select('*')
      .eq('order_id', 21)
      .single();

    if (existingShipment) {
      console.log('⚠️  Shipment already exists for order 21:');
      console.log('- Shipment ID:', existingShipment.shipment_id);
      console.log('- Driver ID:', existingShipment.driver_id);
      console.log('- Status:', existingShipment.status);
    } else {
      console.log('✅ No existing shipment for order 21');
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testOrderConfirm();
