# Apply Geofencing Migration

## Quick Method: Run SQL in Supabase Dashboard

1. Go to your Supabase project dashboard
2. Click on "SQL Editor" in the left sidebar
3. Click "New Query"
4. Copy and paste this SQL:

```sql
-- Add proximity_notified column to shipments table
ALTER TABLE shipments 
ADD COLUMN IF NOT EXISTS proximity_notified BOOLEAN DEFAULT FALSE;

-- Add comment
COMMENT ON COLUMN shipments.proximity_notified IS 'Whether buyer has been notified when driver entered 500m proximity';

-- Add index for efficient querying of in-transit shipments
CREATE INDEX IF NOT EXISTS idx_shipments_status_proximity 
ON shipments(status, proximity_notified) 
WHERE status = 'IN_TRANSIT';
```

5. Click "Run" or press Ctrl+Enter
6. You should see "Success. No rows returned"

## Verify Migration

Run this query to verify the column was added:

```sql
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'shipments' 
AND column_name = 'proximity_notified';
```

Expected result:
```
column_name          | data_type | column_default
---------------------|-----------|---------------
proximity_notified   | boolean   | false
```

## Next Steps

After applying the migration:

1. Restart your backend server
2. The geofencing feature is now active!
3. When drivers update their location, buyers will be notified when within 500m

## Testing

To test the feature:

1. Create an order and confirm it (creates shipment)
2. Login as driver and start the trip
3. Update driver location to within 500m of delivery location
4. Check buyer notifications - should see "Driver Nearby!" notification

## Troubleshooting

If you get an error like "column already exists":
- The migration was already applied
- You can safely ignore this error

If the index creation fails:
- Check if index already exists with: `\d shipments` in SQL editor
- The index is optional but improves performance
