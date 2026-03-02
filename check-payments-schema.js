const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkPaymentsSchema() {
  console.log('🔍 Checking payments table...\n');

  try {
    // Get one payment to see the schema
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .limit(1);

    if (error) {
      console.log('❌ Error:', error.message);
      return;
    }

    if (data && data.length > 0) {
      console.log('✅ Payments table columns:');
      console.log(Object.keys(data[0]));
      console.log('\nSample payment:');
      console.log(JSON.stringify(data[0], null, 2));
    } else {
      console.log('⚠️  No payments found in table');
      console.log('   Checking if table exists...');
      
      // Try to get count
      const { count, error: countError } = await supabase
        .from('payments')
        .select('*', { count: 'exact', head: true });
      
      if (countError) {
        console.log('❌ Table might not exist:', countError.message);
      } else {
        console.log(`✅ Table exists but is empty (count: ${count})`);
      }
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

checkPaymentsSchema();
