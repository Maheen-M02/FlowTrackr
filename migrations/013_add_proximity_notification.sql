-- Add proximity_notified column to shipments table
-- This tracks whether the buyer has been notified when driver is nearby

ALTER TABLE shipments 
ADD COLUMN IF NOT EXISTS proximity_notified BOOLEAN DEFAULT FALSE;

-- Add comment
COMMENT ON COLUMN shipments.proximity_notified IS 'Whether buyer has been notified when driver entered 500m proximity';

-- Add index for efficient querying of in-transit shipments
CREATE INDEX IF NOT EXISTS idx_shipments_status_proximity 
ON shipments(status, proximity_notified) 
WHERE status = 'IN_TRANSIT';
