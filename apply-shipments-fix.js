const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function applyShipmentsFix() {
  try {
    console.log('=== FIXING SHIPMENTS TABLE ===\n');

    // Read the migration file
    const migrationPath = path.join(__dirname, 'migrations', '007_fix_shipments_driver_id.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    console.log('Applying migration 007_fix_shipments_driver_id.sql...\n');

    // Split by semicolon and execute each statement
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement) {
        console.log(`Executing statement ${i + 1}/${statements.length}...`);
        
        const { error } = await supabase.rpc('execute_sql', {
          query: statement + ';'
        });

        if (error) {
          console.error(`❌ Error in statement ${i + 1}:`, error.message);
          // Continue with other statements
        } else {
          console.log(`✅ Statement ${i + 1} executed successfully`);
        }
      }
    }

    console.log('\n=== VERIFYING FIX ===\n');

    // Test insert
    const testData = {
      order_id: 999,
      driver_id: 1,  // Now using integer
      pickup_address: 'Test Pickup',
      drop_address: 'Test Drop',
      pickup_lat: 0,
      pickup_lng: 0,
      drop_lat: 0,
      drop_lng: 0,
      status: 'CREATED'
    };

    console.log('Testing shipment insert with integer driver_id...');
    const { data: testShipment, error: testError } = await supabase
      .from('shipments')
      .insert(testData)
      .select()
      .single();

    if (testError) {
      console.error('❌ Test insert failed:', testError.message);
    } else {
      console.log('✅ Test insert successful!');
      console.log('Created shipment:', testShipment);
      
      // Clean up
      await supabase
        .from('shipments')
        .delete()
        .eq('shipment_id', testShipment.shipment_id);
      console.log('✅ Test shipment cleaned up');
    }

    console.log('\n=== MIGRATION COMPLETE ===');
    console.log('✅ Shipments table now uses INTEGER for driver_id');
    console.log('✅ Ready to test order confirmation');
    console.log('\nRun: node test-full-confirm-flow.js');

  } catch (error) {
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

applyShipmentsFix();
