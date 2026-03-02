const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function applyMigration() {
  try {
    console.log('Applying migration: Allow NULL product_id in order_items...');
    
    // Use the admin API to execute raw SQL
    const { data, error } = await supabase.rpc('exec_sql', {
      query: `
        ALTER TABLE order_items 
        ALTER COLUMN product_id DROP NOT NULL;
      `
    });
    
    if (error) {
      console.error('Error executing SQL:', error);
      
      // Try alternative approach - direct query
      console.log('\nTrying direct approach...');
      const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY,
          'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`
        },
        body: JSON.stringify({
          query: 'ALTER TABLE order_items ALTER COLUMN product_id DROP NOT NULL;'
        })
      });
      
      const result = await response.json();
      console.log('Direct approach result:', result);
    } else {
      console.log('Migration completed successfully!');
      console.log('Result:', data);
    }
    
  } catch (error) {
    console.error('Migration failed:', error.message);
    console.log('\n=== MANUAL STEPS ===');
    console.log('Please run this SQL in your Supabase SQL Editor:');
    console.log('\nALTER TABLE order_items ALTER COLUMN product_id DROP NOT NULL;');
    console.log('\nThis will allow products to be deleted while preserving order history.');
  }
}

applyMigration();
