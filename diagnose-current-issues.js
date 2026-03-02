const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function diagnose() {
  console.log('=== DIAGNOSTIC REPORT ===\n');

  // 1. Check if buyer@test.com exists
  console.log('1. Checking buyer@test.com in auth.users...');
  const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
  
  if (authError) {
    console.error('Error fetching auth users:', authError);
  } else {
    const buyer = authUsers.users.find(u => u.email === 'buyer@test.com');
    if (buyer) {
      console.log('✓ Found buyer in auth.users:', buyer.id);
      
      // Check user_profiles
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', buyer.id)
        .single();
      
      if (profile) {
        console.log('✓ Found buyer profile:', profile);
      } else {
        console.log('✗ No profile found for buyer');
      }
    } else {
      console.log('✗ buyer@test.com NOT found in auth.users');
    }
  }

  // 2. Check shipment 12
  console.log('\n2. Checking shipment 12...');
  const { data: shipment, error: shipError } = await supabase
    .from('shipments')
    .select('*')
    .eq('shipment_id', 12)
    .single();
  
  if (shipError) {
    console.log('✗ Shipment 12 not found:', shipError.message);
  } else {
    console.log('✓ Shipment 12 exists:', shipment);
    
    // Check driver for this shipment
    const { data: driver } = await supabase
      .from('drivers')
      .select('*')
      .eq('driver_id', shipment.driver_id)
      .single();
    
    if (driver) {
      console.log('✓ Driver found:', driver);
    } else {
      console.log('✗ Driver not found for shipment');
    }
  }

  // 3. Check driver@test.com
  console.log('\n3. Checking driver@test.com...');
  const driver = authUsers?.users.find(u => u.email === 'driver@test.com');
  if (driver) {
    console.log('✓ Found driver in auth.users:', driver.id);
    
    const { data: driverRecord } = await supabase
      .from('drivers')
      .select('*')
      .eq('user_id', driver.id);
    
    if (driverRecord && driverRecord.length > 0) {
      console.log('✓ Found driver records:', driverRecord);
    } else {
      console.log('✗ No driver record found');
    }
  }

  // 4. List all shipments
  console.log('\n4. All shipments:');
  const { data: allShipments } = await supabase
    .from('shipments')
    .select('shipment_id, order_id, driver_id, status')
    .order('shipment_id', { ascending: false })
    .limit(5);
  
  console.log(allShipments);
}

diagnose();
