const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function runMigration() {
  try {
    console.log('Running migration 010: Allow NULL product_id in order_items...');
    
    const sql = fs.readFileSync('./migrations/010_allow_null_product_in_order_items.sql', 'utf8');
    
    // Split by semicolon and execute each statement
    const statements = sql.split(';').filter(s => s.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        console.log('Executing:', statement.substring(0, 100) + '...');
        const { error } = await supabase.rpc('execute_sql', { 
          sql_query: statement.trim() 
        });
        
        if (error) {
          console.error('Error:', error);
          throw error;
        }
      }
    }
    
    console.log('Migration completed successfully!');
    
    // Verify the change
    const { data, error } = await supabase
      .from('order_items')
      .select('*')
      .limit(1);
    
    console.log('Verification - order_items sample:', data);
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
