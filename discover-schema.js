const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkSchema() {
  console.log('Checking table structure...\n');
  
  // Check if tables have any data to understand structure
  const tables = ['buyers', 'sellers', 'drivers', 'app_users'];
  
  for (const table of tables) {
    console.log(${table}:);
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      console.log(  Error: );
    } else if (data && data.length > 0) {
      console.log(  Columns:, Object.keys(data[0]));
    } else {
      console.log(  No data, trying insert to discover schema...);
      // Try minimal insert
      const { error: insertError } = await supabase.from(table).insert({}).select();
      if (insertError) {
        console.log(  Insert error: );
      }
    }
    console.log('');
  }
}

checkSchema();
