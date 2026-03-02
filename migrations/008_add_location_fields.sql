-- Add location fields for sellers and buyers
-- This allows sellers to set their pickup location and buyers to set their delivery location

-- Add location fields to app_users table
ALTER TABLE app_users 
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8);

-- Add comment
COMMENT ON COLUMN app_users.address IS 'User address for pickup (seller) or delivery (buyer)';
COMMENT ON COLUMN app_users.latitude IS 'Latitude coordinate';
COMMENT ON COLUMN app_users.longitude IS 'Longitude coordinate';
