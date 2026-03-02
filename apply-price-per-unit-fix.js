require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function applyFix() {
  console.log('Adding price_per_unit column to order_items table...\n');

  const sql = fs.readFileSync('add-price-per-unit-column.sql', 'utf8');

  const { data, error } = await client.rpc('execute_sql', {
    query: sql
  });

  if (error) {
    console.error('❌ Error:', error);
    return;
  }

  console.log('✅ Column added successfully!');
  console.log('Result:', data);
}

applyFix();
