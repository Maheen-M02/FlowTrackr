require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMigration() {
  console.log('🚀 Applying Admin Migration Step by Step\n');

  try {
    // Step 1: Add role check constraint
    console.log('Step 1: Adding role check constraint...');
    await supabase.rpc('execute_sql', {
      query: `
        DO $$ 
        BEGIN
            IF EXISTS (
                SELECT 1 FROM pg_constraint 
                WHERE conname = 'app_users_role_check'
            ) THEN
                ALTER TABLE app_users DROP CONSTRAINT app_users_role_check;
            END IF;
            
            ALTER TABLE app_users 
            ADD CONSTRAINT app_users_role_check 
            CHECK (role IN ('BUYER', 'SELLER', 'DRIVER', 'ADMIN'));
        END $$
      `
    });
    console.log('✅ Role constraint added\n');

    // Step 2: Add user management columns
    console.log('Step 2: Adding user management columns...');
    await supabase.rpc('execute_sql', {
      query: `
        ALTER TABLE app_users 
        ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
        ADD COLUMN IF NOT EXISTS last_login TIMESTAMP,
        ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMP,
        ADD COLUMN IF NOT EXISTS suspended_by UUID REFERENCES auth.users(id),
        ADD COLUMN IF NOT EXISTS suspension_reason TEXT
      `
    });
    console.log('✅ User management columns added\n');

    // Step 3: Create audit_logs table
    console.log('Step 3: Creating audit_logs table...');
    await supabase.rpc('execute_sql', {
      query: `
        CREATE TABLE IF NOT EXISTS audit_logs (
          log_id SERIAL PRIMARY KEY,
          user_id UUID REFERENCES auth.users(id),
          admin_id UUID REFERENCES auth.users(id),
          action VARCHAR(100) NOT NULL,
          entity_type VARCHAR(50),
          entity_id INTEGER,
          old_value JSONB,
          new_value JSONB,
          ip_address VARCHAR(45),
          user_agent TEXT,
          metadata JSONB,
          created_at TIMESTAMP DEFAULT NOW()
        )
      `
    });
    console.log('✅ audit_logs table created\n');

    // Step 4: Create indexes
    console.log('Step 4: Creating indexes...');
    const indexes = [
      'CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id)',
      'CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action)',
      'CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC)',
      'CREATE INDEX IF NOT EXISTS idx_app_users_role ON app_users(role)',
      'CREATE INDEX IF NOT EXISTS idx_app_users_is_active ON app_users(is_active)',
      'CREATE INDEX IF NOT EXISTS idx_app_users_last_login ON app_users(last_login DESC)'
    ];

    for (const indexSQL of indexes) {
      await supabase.rpc('execute_sql', { query: indexSQL });
    }
    console.log('✅ Indexes created\n');

    // Step 5: Disable RLS on audit_logs
    console.log('Step 5: Disabling RLS on audit_logs...');
    await supabase.rpc('execute_sql', {
      query: 'ALTER TABLE audit_logs DISABLE ROW LEVEL SECURITY'
    });
    console.log('✅ RLS disabled on audit_logs\n');

    console.log('✅ Migration completed successfully!\n');
    console.log('Next step: Run node create-admin-user.js\n');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

applyMigration();
