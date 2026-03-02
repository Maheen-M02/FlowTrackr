const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkSchema() {
  console.log('Checking app_users that we created...\n');
  
  const { data, error } = await supabase.from('app_users').select('*');
  if (error) {
    console.log('Error:', error.message);
  } else {
    console.log('app_users records:', data.length);
    if (data.length > 0) {
      console.log('Sample record:', data[0]);
      console.log('\nAll user_ids:', data.map(u => ({ user_id: u.user_id, name: u.name, role: u.role })));
    }
  }
}

checkSchema();
