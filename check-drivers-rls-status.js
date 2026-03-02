require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRLS() {
  console.log('=== Checking Drivers Table RLS Status ===\n');
  
  // Check RLS status
  const { data, error } = await supabase
    .from('drivers')
    .select('*')
    .limit(5);
  
  console.log('Query result:', data);
  console.log('Error:', error);
  console.log('Count:', data ? data.length : 0);
}

checkRLS().catch(console.error);
