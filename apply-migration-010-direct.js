const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function applyMigration() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  console.log('Applying migration via REST API...');
  console.log('URL:', supabaseUrl);
  
  try {
    // Extract project ref from URL
    const projectRef = supabaseUrl.match(/https:\/\/([^.]+)/)[1];
    
    // Use Supabase Management API or direct SQL execution
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': serviceKey,
        'Authorization': `Bearer ${serviceKey}`,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        query: 'ALTER TABLE order_items ALTER COLUMN product_id DROP NOT NULL;'
      })
    });
    
    console.log('Response status:', response.status);
    const result = await response.text();
    console.log('Response:', result);
    
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  console.log('\n=== PLEASE RUN THIS SQL MANUALLY ===');
  console.log('Go to Supabase Dashboard > SQL Editor and run:');
  console.log('\nALTER TABLE order_items ALTER COLUMN product_id DROP NOT NULL;\n');
}

applyMigration();
