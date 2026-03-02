/**
 * Check if execute_sql function exists in Supabase
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function checkFunction() {
  console.log('🔍 Checking for execute_sql function in Supabase...\n');

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    // Try to call the function with a simple query
    const { data, error } = await supabase.rpc('execute_sql', {
      query: 'SELECT 1 as test',
      params: []
    });

    if (error) {
      console.log('❌ Function does NOT exist');
      console.log('Error:', error.message);
      console.log('\n📋 NEXT STEPS:');
      console.log('1. Open Supabase Dashboard: https://supabase.com/dashboard');
      console.log('2. Go to SQL Editor');
      console.log('3. Copy the SQL from: migrations/003_create_execute_sql_function.sql');
      console.log('4. Paste and run it');
      console.log('5. Restart your backend server');
      console.log('\nOr follow the guide in: START_HERE_FIX.md');
      return false;
    }

    console.log('✅ Function EXISTS and works!');
    console.log('Test result:', data);
    console.log('\n🎉 Your database is properly configured!');
    console.log('Backend should work now. If not, restart it with: npm run dev');
    return true;

  } catch (error) {
    console.error('❌ Error checking function:', error.message);
    return false;
  }
}

checkFunction();
