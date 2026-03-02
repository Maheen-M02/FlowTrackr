// Check shipment #18 status and location data

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkShipment() {
  try {
    console.log('🔍 Checking Shipment #18...\n');
    
    const { data: shipment, error } = await supabase
      .from('shipments')
      .select('*')
      .eq('shipment_id', 18)
      .single();
    
    if (error) {
      console.error('❌ Error:', error);
      return;
    }
    
    if (!shipment) {
      console.log('❌ Shipment #18 not found');
      return;
    }
    
    console.log('📦 Shipment Details:');
    console.log('  Shipment ID:', shipment.shipment_id);
    console.log('  Order ID:', shipment.order_id);
    console.log('  Status:', shipment.status);
    console.log('  Driver ID:', shipment.driver_id);
    console.log('\n📍 Location Data:');
    console.log('  Pickup Address:', shipment.pickup_address);
    console.log('  Pickup Coords:', shipment.pickup_lat, shipment.pickup_lng);
    console.log('  Drop Address:', shipment.drop_address);
    console.log('  Drop Coords:', shipment.drop_lat, shipment.drop_lng);
    console.log('  Driver Current:', shipment.driver_current_lat, shipment.driver_current_lng);
    console.log('  Last Update:', shipment.last_location_update);
    
    console.log('\n📊 Analysis:');
    
    if (shipment.status === 'DELIVERED') {
      console.log('⚠️  Status is DELIVERED - map won\'t show!');
      console.log('   The map only displays when status is IN_TRANSIT');
      console.log('   This shipment has already been delivered.');
    } else if (shipment.status === 'IN_TRANSIT') {
      console.log('✅ Status is IN_TRANSIT - map should show');
      
      if (!shipment.pickup_lat || !shipment.pickup_lng || !shipment.drop_lat || !shipment.drop_lng) {
        console.log('❌ Missing pickup/drop coordinates!');
      } else {
        console.log('✅ Pickup and drop coordinates present');
      }
      
      if (!shipment.driver_current_lat || !shipment.driver_current_lng) {
        console.log('⚠️  Driver location not set - only pickup/drop markers will show');
      } else {
        console.log('✅ Driver location present - all 3 markers will show');
      }
    } else {
      console.log(`⚠️  Status is ${shipment.status} - map won't show`);
      console.log('   Map only shows for IN_TRANSIT status');
    }
    
    console.log('\n💡 Solution:');
    if (shipment.status === 'DELIVERED' || shipment.status === 'COMPLETED') {
      console.log('This shipment is already delivered. To test the map:');
      console.log('1. Create a new order');
      console.log('2. Confirm it as seller');
      console.log('3. Start trip as driver (this sets status to IN_TRANSIT)');
      console.log('4. Then track it as buyer - you\'ll see the map!');
    } else if (shipment.status === 'CREATED') {
      console.log('Driver needs to start the trip first!');
      console.log('Login as driver and click "Start Trip" on this shipment.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkShipment();
