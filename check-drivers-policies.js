require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPolicies() {
  console.log('=== Checking Drivers Table Policies ===\n');
  
  // Try a direct query to see if it works
  console.log('Test 1: Direct query with SERVICE_ROLE_KEY...');
  const { data: testData, error: testError } = await supabase
    .from('drivers')
    .select('*');
  
  console.log('Result:', testData);
  console.log('Error:', testError);
  console.log('Count:', testData ? testData.length : 0);
  console.log();
  
  // Try with specific user_id
  console.log('Test 2: Query with user_id filter...');
  const { data: userData, error: userError } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', '2eecd559-2eaf-41db-86a3-3a271061857e');
  
  console.log('Result:', userData);
  console.log('Error:', userError);
  console.log('Count:', userData ? userData.length : 0);
}

checkPolicies().catch(console.error);
