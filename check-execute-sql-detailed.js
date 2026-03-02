const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkExecuteSql() {
  console.log('🔍 Checking execute_sql function...\n');

  // Get the function definition
  console.log('1️⃣ Getting execute_sql function definition...');
  const { data: funcDef, error: funcError } = await supabase.rpc('execute_sql', {
    query: `
      SELECT pg_get_functiondef(oid) as definition
      FROM pg_proc
      WHERE proname = 'execute_sql'
    `,
    params: []
  });

  if (funcError) {
    console.error('❌ Error:', funcError);
  } else {
    console.log('✅ Function definition:');
    console.log(funcDef[0]?.definition || 'Not found');
  }

  // Test simple SELECT
  console.log('\n2️⃣ Testing simple SELECT...');
  const { data: selectTest, error: selectError } =