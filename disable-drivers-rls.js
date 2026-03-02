require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function disableRLS() {
  console.log('=== Disabling RLS on Drivers Table ===\n');
  
  const { data, error } = await supabase
    .rpc('execute_sql', {
      query: 'ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;',
      params: []
    });
  
  console.log('Result:', data);
  console.log('Error:', error);
  
  if (!error) {
    console.log('\n✓ RLS disabled successfully on drivers table');
  }
}

disableRLS().catch(console.error);
