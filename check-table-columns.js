const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkColumns() {
  const tables = ['buyers', 'sellers', 'drivers'];
  
  for (const table of tables) {
    console.log(`\n${table} table:`);
    const { data, error } = await supabase.from(table).select('*').limit(0);
    if (error) {
      console.log(`  Error: ${error.message}`);
      console.log(`  Details: ${error.details}`);
      console.log(`  Hint: ${error.hint}`);
    } else {
      console.log(`  Query successful (no data expected)`);
    }
  }
}

checkColumns();
