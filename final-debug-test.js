const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function finalDebug() {
  console.log('=== FINAL DEBUG TEST ===\n');

  // 1. Check driver with driver_id = 1
  console.log('1. Checking driver with driver_id = 1...');
  const { data: driver1, error: err1 } = await supabase
    .from('drivers')
    .select('*')
    .eq('driver_id', 1);
  
  console.log('Result:', driver1);
  console.log('Error:', err1);

  // 2. Check driver with driver_id = "1" (string)
  console.log('\n2. Checking driver with driver_id = "1" (string)...');
  const { data: driver2, error: err2 } = await supabase
    .from('drivers')
    .select('*')
    .eq('driver_id', '1');
  
  console.log('Result:', driver2);
  console.log('Error:', err2);

  // 3. Check driver with user_id
  console.log('\n3. Checking driver with user_id = 2eecd559-2eaf-41db-86a3-3a271061857e...');
  const { data: driver3, error: err3 } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', '2eecd559-2eaf-41db-86a3-3a271061857e');
  
  console.log('Result:', driver3);
  console.log('Error:', err3);

  // 4. Try to update driver status
  if (driver1 && driver1.length > 0) {
    console.log('\n4. Trying to update driver status...');
    const { data: updated, error: updateErr } = await supabase
      .from('drivers')
      .update({ status: 'AVAILABLE' })
      .eq('driver_id', 1)
      .select();
    
    console.log('Update result:', updated);
    console.log('Update error:', updateErr);
  }
}

finalDebug();
