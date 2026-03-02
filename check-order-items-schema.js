require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSchema() {
  const { data, error } = await client.rpc('execute_sql', {
    sql_query: `
      SELECT column_name, data_type, udt_name
      FROM information_schema.columns
      WHERE table_name = 'order_items'
      ORDER BY ordinal_position
    `
  });

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log('order_items table schema:');
  console.log(JSON.stringify(data, null, 2));
}

checkSchema();
