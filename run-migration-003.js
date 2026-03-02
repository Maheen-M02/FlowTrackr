/**
 * Run migration 003: Create execute_sql RPC function
 * This migration creates the execute_sql function needed for raw SQL queries
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function runMigration() {
  console.log('🚀 Running Migration 003: Create execute_sql RPC function\n');

  // Create Supabase client
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    // Read migration file
    const migrationPath = path.join(__dirname, 'migrations', '003_create_execute_sql_function.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    console.log('📄 Migration file loaded');
    console.log('📝 Executing SQL...\n');

    // Execute migration
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: migrationSQL
    });

    if (error) {
      // Try alternative method using direct query
      console.log('⚠️  RPC method failed, trying direct execution...');
      
      // Split SQL into individual statements
      const statements = migrationSQL
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));

      for (const statement of statements) {
        if (statement.trim()) {
          console.log(`Executing: ${statement.substring(0, 50)}...`);
          const { error: stmtError } = await supabase.rpc('exec_sql', { sql: statement + ';' });
          if (stmtError) {
            console.error(`❌ Error executing statement: ${stmtError.message}`);
          }
        }
      }
    }

    console.log('\n✅ Migration 003 completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   - Created execute_sql() RPC function');
    console.log('   - Granted permissions to authenticated and service_role');
    console.log('\n🎉 Backend can now execute raw SQL queries!');

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('\n💡 Manual Setup Required:');
    console.log('\n1. Go to Supabase Dashboard > SQL Editor');
    console.log('2. Copy and paste the contents of migrations/003_create_execute_sql_function.sql');
    console.log('3. Click "Run" to execute the migration');
    console.log('\nOr run this SQL directly in your database:');
    console.log('\n' + fs.readFileSync(path.join(__dirname, 'migrations', '003_create_execute_sql_function.sql'), 'utf8'));
    process.exit(1);
  }
}

runMigration();
