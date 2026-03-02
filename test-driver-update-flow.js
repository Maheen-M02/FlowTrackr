require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDriverUpdateFlow() {
  console.log('=== Testing Driver Update Flow ===\n');
  
  const driverId = '1'; // String as it comes from the service
  const status = 'AVAILABLE';
  
  console.log('Input:', { driverId, status, type: typeof driverId });
  console.log('Parsed:', { parsed: parseInt(driverId), type: typeof parseInt(driverId) });
  console.log();
  
  // Test 1: Update with parseInt
  console.log('Test 1: Update with parseInt(driverId)...');
  const { data: data1, error: error1 } = await supabase
    .from('drivers')
    .update({ status: status })
    .eq('driver_id', parseInt(driverId))
    .select();
  
  console.log('Result:', data1);
  console.log('Error:', error1);
  console.log('Data length:', data1 ? data1.length : 0);
  console.log();
  
  // Test 2: Update with string driverId
  console.log('Test 2: Update with string driverId...');
  const { data: data2, error: error2 } = await supabase
    .from('drivers')
    .update({ status: status })
    .eq('driver_id', driverId)
    .select();
  
  console.log('Result:', data2);
  console.log('Error:', error2);
  console.log('Data length:', data2 ? data2.length : 0);
  console.log();
  
  // Test 3: Check what the actual driver_id type is
  console.log('Test 3: Checking driver_id type in database...');
  const { data: data3, error: error3 } = await supabase
    .from('drivers')
    .select('driver_id')
    .eq('driver_id', 1);
  
  console.log('Result:', data3);
  console.log('Type of driver_id:', data3 && data3[0] ? typeof data3[0].driver_id : 'N/A');
  console.log();
  
  // Test 4: Simulate the exact flow from the service
  console.log('Test 4: Simulating exact service flow...');
  
  // Get driver by user_id (as done in ShipmentService)
  const userId = '2eecd559-2eaf-41db-86a3-3a271061857e';
  const { data: driverRecords, error: driverError } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', userId);
  
  console.log('Driver lookup result:', driverRecords);
  console.log('Driver lookup error:', driverError);
  
  if (driverRecords && driverRecords.length > 0) {
    const driver = driverRecords[0];
    console.log('Driver found:', driver);
    console.log('Driver ID:', driver.driver_id, 'Type:', typeof driver.driver_id);
    
    // Now try to update using this driver_id
    const driverIdStr = driver.driver_id.toString();
    console.log('Converting to string:', driverIdStr, 'Type:', typeof driverIdStr);
    
    const { data: updateData, error: updateError } = await supabase
      .from('drivers')
      .update({ status: 'AVAILABLE' })
      .eq('driver_id', parseInt(driverIdStr))
      .select();
    
    console.log('Update result:', updateData);
    console.log('Update error:', updateError);
    console.log('Update data length:', updateData ? updateData.length : 0);
  }
}

testDriverUpdateFlow().catch(console.error);
