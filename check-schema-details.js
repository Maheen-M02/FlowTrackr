const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkSchema() {
  console.log('Checking actual table schemas...\n');
  
  // Try inserting with minimal data to see what's required
  const testId = '00000000-0000-0000-0000-000000000000';
  
  // Test buyers
  console.log('Testing buyers table:');
  const { error: buyerError } = await supabase.from('buyers').insert({ buyer_id: testId, name: 'Test' }).select();
  if (buyerError) {
    console.log('  Required fields:', buyerError.message);
  } else {
    console.log('  Success! Cleaning up...');
    await supabase.from('buyers').delete().eq('buyer_id', testId);
  }
  
  // Test sellers
  console.log('\nTesting sellers table:');
  const { error: sellerError } = await supabase.from('sellers').insert({ seller_id: testId, name: 'Test' }).select();
  if (sellerError) {
    console.log('  Required fields:', sellerError.message);
  } else {
    console.log('  Success! Cleaning up...');
    await supabase.from('sellers').delete().eq('seller_id', testId);
  }
  
  // Test drivers
  console.log('\nTesting drivers table:');
  const { error: driverError } = await supabase.from('drivers').insert({ driver_id: testId, name: 'Test', status: 'AVAILABLE' }).select();
  if (driverError) {
    console.log('  Required fields:', driverError.message);
  } else {
    console.log('  Success! Cleaning up...');
    await supabase.from('drivers').delete().eq('driver_id', testId);
  }
}

checkSchema();
