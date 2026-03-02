require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDuplicateDrivers() {
  console.log('=== Checking for Duplicate Drivers ===\n');
  
  const userId = '2eecd559-2eaf-41db-86a3-3a271061857e';
  
  // Query WITHOUT .single()
  const { data: drivers, error } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', userId);
  
  console.log('Drivers found:', drivers);
  console.log('Count:', drivers ? drivers.length : 0);
  console.log('Error:', error);
  console.log();
  
  // Try with .single()
  console.log('Trying with .single()...');
  const { data: singleDriver, error: singleError } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  console.log('Single driver:', singleDriver);
  console.log('Single error:', singleError);
}

checkDuplicateDrivers().catch(console.error);
