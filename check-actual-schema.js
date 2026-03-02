const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkSchema() {
  console.log('🔍 Checking actual database schema...\n');
  
  const tables = ['products', 'inventory', 'buyers', 'sellers', 'drivers', 'buyer_seller_mapping'];
  
  for (const table of tables) {
    console.log(`\n📋 ${table.toUpperCase()}`);
    console.log('='.repeat(50));
    
    const { data, error } = await supabase.from(table).select('*').limit(1);
    
    if (error) {
      console.log(`❌ Error: ${error.message}`);
    } else if (data && data.length > 0) {
      console.log('Columns:', Object.keys(data[0]).join(', '));
      console.log('Sample:', JSON.stringify(data[0], null, 2));
    } else {
      // Try to get schema info by attempting an insert with empty object
      const { error: insertError } = await supabase.from(table).insert({}).select();
      if (insertError) {
        console.log('Schema info from error:', insertError.message);
      }
    }
  }
  
  // Check app_users to see what user_ids we have
  console.log('\n\n📋 APP_USERS (our test users)');
  console.log('='.repeat(50));
  const { data: users } = await supabase.from('app_users').select('*');
  if (users) {
    users.forEach(u => {
      console.log(`${u.role}: ${u.name} (${u.user_id})`);
    });
  }
}

checkSchema();
