const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkInventory() {
  const { data, error } = await supabase.from('inventory').select('*').limit(1);
  
  if (error) {
    console.log('Error:', error.message);
  } else if (data && data.length > 0) {
    console.log('Inventory columns:', Object.keys(data[0]));
    console.log('Sample:', data[0]);
  } else {
    console.log('No inventory records found');
    // Try to insert empty to see error
    const { error: insertError } = await supabase.from('inventory').insert({});
    console.log('Schema info:', insertError?.message);
  }
}

checkInventory();
