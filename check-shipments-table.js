const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkShipmentsTable() {
  try {
    console.log('Checking shipments table schema...\n');

    // Get table schema
    const { data: schema, error: schemaError } = await supabase
      .rpc('execute_sql', {
        query: `
          SELECT 
            column_name, 
            data_type, 
            is_nullable,
            column_default
          FROM information_schema.columns
          WHERE table_name = 'shipments'
          ORDER BY ordinal_position;
        `
      });

    if (schemaError) {
      console.error('Error fetching schema:', schemaError);
      return;
    }

    console.log('Shipments table columns:');
    schema.forEach(col => {
      console.log(`- ${col.column_name}:`);
      console.log(`  Type: ${col.data_type}`);
      console.log(`  Nullable: ${col.is_nullable}`);
      console.log(`  Default: ${col.column_default || 'none'}`);
      console.log();
    });

    // Try to insert a test shipment directly
    console.log('Testing direct shipment insert...\n');
    
    const testData = {
      order_id: '999',
      driver_id: '1',
      pickup_address: 'Test Pickup',
      drop_address: 'Test Drop',
      pickup_lat: 0,
      pickup_lng: 0,
      drop_lat: 0,
      drop_lng: 0,
      status: 'CREATED'
    };

    console.log('Test data:', JSON.stringify(testData, null, 2));

    const { data: insertResult, error: insertError } = await supabase
      .from('shipments')
      .insert(testData)
      .select()
      .single();

    if (insertError) {
      console.error('❌ Insert failed:', insertError);
      console.error('Error details:', JSON.stringify(insertError, null, 2));
    } else {
      console.log('✅ Insert successful!');
      console.log('Created shipment:', insertResult);
      
      // Clean up test data
      await supabase
        .from('shipments')
        .delete()
        .eq('shipment_id', insertResult.shipment_id);
      console.log('Test shipment cleaned up');
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkShipmentsTable();
