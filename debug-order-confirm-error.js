const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function debugOrder() {
  try {
    console.log('Checking order 38...\n');

    // Get order details
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('order_id', 38)
      .single();

    if (orderError) {
      console.error('Order error:', orderError);
      return;
    }

    console.log('Order:', JSON.stringify(order, null, 2));

    // Check if shipment already exists
    const { data: existingShipment, error: shipmentError } = await supabase
      .from('shipments')
      .select('*')
      .eq('order_id', 38);

    console.log('\nExisting shipments:', JSON.stringify(existingShipment, null, 2));

    // Check drivers
    const { data: drivers, error: driversError } = await supabase
      .from('drivers')
      .select('*');

    console.log('\nAvailable drivers:', drivers?.length || 0);
    if (drivers && drivers.length > 0) {
      console.log('First driver:', JSON.stringify(drivers[0], null, 2));
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

debugOrder();
