const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkActualSchema() {
  console.log('Checking actual database schema...\n');
  
  // Try to insert test records to see what columns are actually required
  const testId = '00000000-0000-0000-0000-000000000000';
  
  // Test buyers with user_id and company_name
  console.log('Testing buyers table:');
  let { error: buyerError } = await supabase.from('buyers').insert({ 
    buyer_id: testId, 
    user_id: testId,
    company_name: 'Test Company' 
  }).select();
  
  if (buyerError) {
    console.log('  Error:', buyerError.message);
  } else {
    console.log('  Success! Columns: buyer_id, user_id, company_name');
    await supabase.from('buyers').delete().eq('buyer_id', testId);
  }
  
  // Test sellers
  console.log('\nTesting sellers table:');
  let { error: sellerError } = await supabase.from('sellers').insert({ 
    seller_id: testId,
    user_id: testId,
    warehouse_address: 'Test Address' 
  }).select();
  
  if (sellerError) {
    console.log('  Error:', sellerError.message);
  } else {
    console.log('  Success! Columns: seller_id, user_id, warehouse_address');
    await supabase.from('sellers').delete().eq('seller_id', testId);
  }
  
  // Test drivers
  console.log('\nTesting drivers table:');
  let { error: driverError } = await supabase.from('drivers').insert({ 
    driver_id: testId,
    user_id: testId,
    vehicle_number: 'TEST123',
    license_number: 'DL123456',
    status: 'AVAILABLE' 
  }).select();
  
  if (driverError) {
    console.log('  Error:', driverError.message);
  } else {
    console.log('  Success! Columns: driver_id, user_id, vehicle_number, license_number, status');
    await supabase.from('drivers').delete().eq('driver_id', testId);
  }
}

checkActualSchema();
