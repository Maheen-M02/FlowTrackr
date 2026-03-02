require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDriversRLS() {
  console.log('=== Checking Drivers Table RLS ===\n');
  
  // Check if RLS is enabled
  const { data: tables, error: tablesError } = await supabase
    .rpc('execute_sql', {
      query: `
        SELECT 
          schemaname,
          tablename,
          rowsecurity
        FROM pg_tables
        WHERE tablename = 'drivers';
      `,
      params: []
    });
  
  console.log('RLS Status:', tables);
  console.log('Error:', tablesError);
  console.log();
  
  // Check RLS policies
  const { data: policies, error: policiesError } = await supabase
    .rpc('execute_sql', {
      query: `
        SELECT 
          policyname,
          permissive,
          roles,
          cmd,
          qual,
          with_check
        FROM pg_policies
        WHERE tablename = 'drivers';
      `,
      params: []
    });
  
  console.log('RLS Policies:', policies);
  console.log('Error:', policiesError);
  console.log();
  
  // Try to query drivers with service role key
  console.log('Testing query with SERVICE_ROLE_KEY...');
  const { data: drivers, error: driversError } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', '2eecd559-2eaf-41db-86a3-3a271061857e');
  
  console.log('Drivers found:', drivers);
  console.log('Error:', driversError);
}

checkDriversRLS().catch(console.error);
