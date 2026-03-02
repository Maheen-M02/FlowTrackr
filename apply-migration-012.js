require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMigration() {
  console.log('🚀 Applying Migration 012: Admin Role and Audit System\n');

  try {
    // Read migration file
    const migrationPath = path.join(__dirname, 'migrations', '012_add_admin_role_and_audit.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    // Split by statement (simple split on $$; for DO blocks)
    const statements = migrationSQL
      .split(/;\s*(?=--|CREATE|ALTER|COMMENT|DO)/g)
      .filter(stmt => stmt.trim() && !stmt.trim().startsWith('--'));

    console.log(`Found ${statements.length} SQL statements to execute\n`);

    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i].trim();
      if (!stmt) continue;

      console.log(`Executing statement ${i + 1}/${statements.length}...`);
      
      const { data, error } = await supabase.rpc('execute_sql', {
        query: stmt
      });

      if (error) {
        console.error(`❌ Error in statement ${i + 1}:`, error.message);
        console.error('Statement:', stmt.substring(0, 200));
        throw error;
      }

      console.log(`✅ Statement ${i + 1} executed successfully`);
    }

    console.log('\n✅ Migration 012 applied successfully!\n');
    console.log('Next steps:');
    console.log('1. Run: node create-admin-user.js');
    console.log('2. Restart backend server');
    console.log('3. Test admin login with admin@test.com / Test123!@#\n');

  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  }
}

applyMigration();
