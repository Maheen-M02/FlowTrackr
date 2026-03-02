-- Add driver current location fields for real-time tracking
-- Run this in Supabase Dashboard SQL Editor

-- Add columns for driver's current location (if they don't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'shipments' AND column_name = 'driver_current_lat') THEN
        ALTER TABLE shipments ADD COLUMN driver_current_lat DECIMAL(10, 8);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'shipments' AND column_name = 'driver_current_lng') THEN
        ALTER TABLE shipments ADD COLUMN driver_current_lng DECIMAL(11, 8);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'shipments' AND column_name = 'last_location_update') THEN
        ALTER TABLE shipments ADD COLUMN last_location_update TIMESTAMP WITH TIME ZONE;
    END IF;
END $$;

-- Add comment
COMMENT ON COLUMN shipments.driver_current_lat IS 'Driver current latitude for real-time tracking';
COMMENT ON COLUMN shipments.driver_current_lng IS 'Driver current longitude for real-time tracking';
COMMENT ON COLUMN shipments.last_location_update IS 'Timestamp of last location update from driver';
