-- Migration 012: Add Admin Role and Audit System
-- Description: Adds ADMIN role support, audit logging, and user management fields

-- Step 1: Role column is TEXT type, no enum modification needed
-- The role column in app_users is TEXT, so ADMIN can be used directly
-- Add a check constraint to ensure valid roles
DO $$ 
BEGIN
    -- Drop existing constraint if it exists
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'app_users_role_check'
    ) THEN
        ALTER TABLE app_users DROP CONSTRAINT app_users_role_check;
    END IF;
    
    -- Add constraint with ADMIN role included
    ALTER TABLE app_users 
    ADD CONSTRAINT app_users_role_check 
    CHECK (role IN ('BUYER', 'SELLER', 'DRIVER', 'ADMIN'));
END $$;

-- Step 2: Add user management fields to app_users
ALTER TABLE app_users 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS last_login TIMESTAMP,
ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS suspended_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS suspension_reason TEXT;

-- Step 3: Create audit_logs table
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
);

-- Step 4: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_app_users_role ON app_users(role);
CREATE INDEX IF NOT EXISTS idx_app_users_is_active ON app_users(is_active);
CREATE INDEX IF NOT EXISTS idx_app_users_last_login ON app_users(last_login DESC);

-- Step 5: Disable RLS on audit_logs for admin access
ALTER TABLE audit_logs DISABLE ROW LEVEL SECURITY;

-- Step 6: Add comments for documentation
COMMENT ON TABLE audit_logs IS 'Audit trail for all admin actions and system changes';
COMMENT ON COLUMN audit_logs.action IS 'Action performed (e.g., USER_LOGIN, ORDER_UPDATED, IMPERSONATION_START)';
COMMENT ON COLUMN audit_logs.entity_type IS 'Type of entity affected (e.g., USER, ORDER, SHIPMENT)';
COMMENT ON COLUMN audit_logs.metadata IS 'Additional context data in JSON format';

COMMENT ON COLUMN app_users.is_active IS 'Whether user account is active (false = suspended)';
COMMENT ON COLUMN app_users.last_login IS 'Timestamp of last successful login';
COMMENT ON COLUMN app_users.suspended_at IS 'When the account was suspended';
COMMENT ON COLUMN app_users.suspended_by IS 'Admin user who suspended this account';
COMMENT ON COLUMN app_users.suspension_reason IS 'Reason for account suspension';

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Migration 012 completed successfully';
    RAISE NOTICE '- ADMIN role added to role check constraint';
    RAISE NOTICE '- User management fields added to app_users';
    RAISE NOTICE '- audit_logs table created';
    RAISE NOTICE '- Performance indexes created';
    RAISE NOTICE 'Next step: Create admin user with create-admin-user.js';
END $$;
