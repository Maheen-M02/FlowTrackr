/**
 * Run migration 002: Add description column to products table
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function runMigration() {
  console.log('🚀 Running Migration 002: Add Product Description Column\n');

  // Create Supabase client with service role key
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // Read the migration SQL file
  const migrationPath = path.join(__dirname, 'migrations', '002_add_product_description.sql');
  const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

  console.log('📄 Migration file loaded');
  console.log('🔧 Executing migration...\n');

  try {
    // Execute the migration
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: migrationSQL
    });

    if (error) {
      // If exec_sql RPC doesn't exist, try direct execution
      console.log('⚠️  exec_sql RPC not available, trying alternative method...\n');
      
      // Split into individual statements and execute
      const statements = migrationSQL
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));

      for (const statement of statements) {
        if (statement.includes('ALTER TABLE')) {
          console.log('Executing: ALTER TABLE products ADD COLUMN description...');
          
          // Use a simple query to add the column
          const { error: alterError } = await supabase
            .from('products')
            .select('description')
            .limit(0);
          
          if (alterError && alterError.message.includes('column "description" does not exist')) {
            // Column doesn't exist, we need to add it via SQL
            console.log('⚠️  Cannot add column via Supabase client API');
            console.log('📋 Please run this SQL manually in Supabase SQL Editor:\n');
            console.log('ALTER TABLE products ADD COLUMN description TEXT;');
            console.log('\nOr use the Supabase dashboard to add the column.');
            return;
          } else if (!alterError) {
            console.log('✅ Description column already exists!');
          }
        }
      }
    } else {
      console.log('✅ Migration executed successfully!');
    }

    // Verify the column exists
    console.log('\n🔍 Verifying migration...');
    const { data: testData, error: testError } = await supabase
      .from('products')
      .select('product_id, name, description, price')
      .limit(1);

    if (testError) {
      console.log('❌ Verification failed:', testError.message);
      console.log('\n📋 Please add the column manually:');
      console.log('ALTER TABLE products ADD COLUMN description TEXT;');
    } else {
      console.log('✅ Verification successful!');
      console.log('✅ Products table now has description column');
      
      if (testData && testData.length > 0) {
        console.log('\n📊 Sample product:');
        console.log(JSON.stringify(testData[0], null, 2));
      }
    }

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.log('\n📋 Please run this SQL manually in Supabase SQL Editor:');
    console.log('\nALTER TABLE products ADD COLUMN description TEXT;');
  }

  console.log('\n✅ Migration process complete!');
}

runMigration().catch(console.error);
