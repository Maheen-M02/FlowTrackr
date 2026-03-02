const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkShipmentsDirect() {
  try {
    console.log('Checking shipments table...\n');

    // Try to get existing shipments to see the structure
    const { data: existingShipments, error: fetchError } = await supabase
      .from('shipments')
      .select('*')
      .limit(1);

    if (fetchError) {
      console.error('Error fetching shipments:', fetchError);
    } else if (existingShipments && existingShipments.length > 0) {
      console.log('Existing shipment structure:');
      console.log(JSON.stringify(existingShipments[0], null, 2));
      console.log('\nColumn types:');
      Object.keys(existingShipments[0]).forEach(key => {
        console.log(`- ${key}: ${typeof existingShipments[0][key]}`);
      });
    } else {
      console.log('No existing shipments found');
    }

    // Try to insert a test shipment
    console.log('\n\nTesting shipment insert...\n');
    
    const testData = {
      order_id: 999,
      driver_id: '1',
      pickup_address: 'Test Pickup Address',
      drop_address: 'Test Drop Address',
      pickup_lat: 0.0,
      pickup_lng: 0.0,
      drop_lat: 0.0,
      drop_lng: 0.0,
      status: 'CREATED'
    };

    console.log('Attempting to insert:', JSON.stringify(testData, null, 2));

    const { data: insertResult, error: insertError } = await supabase
      .from('shipments')
      .insert(testData)
      .select()
      .single();

    if (insertError) {
      console.error('\n❌ Insert failed!');
      console.error('Error code:', insertError.code);
      console.error('Error message:', insertError.message);
      console.error('Error details:', insertError.details);
      console.error('Error hint:', insertError.hint);
      
      // Try with different order_id type
      console.log('\n\nTrying with string order_id...');
      const testData2 = { ...testData, order_id: '999' };
      const { data: result2, error: error2 } = await supabase
        .from('shipments')
        .insert(testData2)
        .select()
        .single();
      
      if (error2) {
        console.error('❌ Still failed:', error2.message);
      } else {
        console.log('✅ Success with string order_id!');
        console.log('Result:', result2);
        // Clean up
        await supabase.from('shipments').delete().eq('shipment_id', result2.shipment_id);
      }
    } else {
      console.log('\n✅ Insert successful!');
      console.log('Created shipment:', insertResult);
      
      // Clean up
      await supabase
        .from('shipments')
        .delete()
        .eq('shipment_id', insertResult.shipment_id);
      console.log('Test shipment cleaned up');
    }

  } catch (error) {
    console.error('Unexpected error:', error.message);
    console.error('Stack:', error.stack);
  }
}

checkShipmentsDirect();
