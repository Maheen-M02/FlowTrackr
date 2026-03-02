/**
 * Run migration 005: Fix inventory RPC functions to use INTEGER
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function runMigration() {
  console.log('🔧 Running Migration 005: Fix Inventory RPC Functions\n');

  try {
    // Read the SQL file
    const sqlPath = path.join(__dirname, 'migrations', '005_fix_inventory_rpc_functions.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('📄 SQL Migration:');
    console.log('---');
    console.log(sql);
    console.log('---\n');

    // Split by semicolons and execute each statement
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    console.log(`📝 Executing ${statements.length} SQL statements...\n`);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';';
      console.log(`${i + 1}/${statements.length} Executing...`);
      
      const { data, error } = await supabase.rpc('execute_sql', {
        query: statement
      });

      if (error) {
        console.error(`   ❌ Failed:`, error.message);
        
        // If execute_sql is broken, show manual instructions
        if (error.message.includes('does not exist') || error.message.includes('syntax error')) {
          console.log('\n⚠️  execute_sql RPC is broken or unavailable');
          console.log('\n📋 MANUAL STEPS:');
          console.log('1. Go to: https://supabase.com/dashboard/project/jpzxlfpovkscgfhjalkx/sql');
          console.log('2. Click "New Query"');
          console.log('3. Copy and paste the ENTIRE content from:');
          console.log('   migrations/005_fix_inventory_rpc_functions.sql');
          console.log('4. Click "Run"');
          console.log('\n   Then run: node test-full-order-flow.js');
          return;
        }
      } else {
        console.log(`   ✅ Success`);
      }
    }

    console.log('\n✅ Migration completed successfully!');
    console.log('\n🧪 Testing the fix...');
    
    // Test the fixed function
    const { data: testData, error: testError } = await supabase.rpc('reserve_inventory', {
      p_product_id: 30,
      p_quantity: 1
    });

    if (testError) {
      console.error('❌ Test failed:', testError.message);
    } else {
      console.log('✅ RPC function works!');
      
      // Release it back
      await supabase.rpc('release_inventory', {
        p_product_id: 30,
        p_quantity: 1
      });
      console.log('✅ Inventory released back');
    }

    console.log('\n🎉 All done! Now test the order flow:');
    console.log('   node test-full-order-flow.js');

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('   Stack:', error.stack);
  }
}

runMigration();
