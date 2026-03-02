const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function debugConfirmError() {
  try {
    console.log('Debugging order confirmation error...\n');

    // Check order 17
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('order_id', 17)
      .single();

    if (orderError) {
      console.error('❌ Error fetching order:', orderError);
      return;
    }

    if (!order) {
      console.log('❌ Order 17 not found');
      return;
    }

    console.log('✅ Order 17 found:');
    console.log('- Status:', order.status);
    console.log('- Buyer ID:', order.buyer_id);
    console.log('- Seller ID:', order.seller_id);
    console.log('- Total Amount:', order.total_amount);
    console.log('- Delivery Address:', order.delivery_address || 'Not set');
    console.log();

    // Check if order is already confirmed
    if (order.status !== 'PENDING') {
      console.log('⚠️  Order is not PENDING (current status:', order.status + ')');
      console.log('Cannot confirm an order that is not PENDING');
      return;
    }

    // Check available drivers
    const { data: drivers, error: driversError } = await supabase
      .from('drivers')
      .select('*')
      .eq('status', 'AVAILABLE');

    if (driversError) {
      console.error('❌ Error fetching drivers:', driversError);
      return;
    }

    console.log(`Available drivers: ${drivers?.length || 0}`);
    if (drivers && drivers.length > 0) {
      console.log('First available driver:');
      console.log('- Driver ID:', drivers[0].driver_id, '(type:', typeof drivers[0].driver_id + ')');
      console.log('- User ID:', drivers[0].user_id);
      console.log('- Vehicle:', drivers[0].vehicle_number);
      console.log('- Status:', drivers[0].status);
    } else {
      console.log('❌ No available drivers!');
    }
    console.log();

    // Check if shipment already exists
    const { data: existingShipment } = await supabase
      .from('shipments')
      .select('*')
      .eq('order_id', 17)
      .single();

    if (existingShipment) {
      console.log('⚠️  Shipment already exists for order 17:');
      console.log('- Shipment ID:', existingShipment.shipment_id);
      console.log('- Driver ID:', existingShipment.driver_id);
      console.log('- Status:', existingShipment.status);
      console.log('\nThis might be causing the error if trying to create duplicate shipment');
    } else {
      console.log('✅ No existing shipment for order 17');
    }
    console.log();

    // Check shipments table schema
    const { data: shipmentSchema, error: schemaError } = await supabase
      .rpc('execute_sql', {
        query: `
          SELECT column_name, data_type, is_nullable
          FROM information_schema.columns
          WHERE table_name = 'shipments'
          ORDER BY ordinal_position;
        `
      });

    if (!schemaError && shipmentSchema) {
      console.log('Shipments table schema:');
      shipmentSchema.forEach(col => {
        console.log(`- ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      });
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

debugConfirmError();
