-- Fix Shipment #18 to show the map properly
-- Run this in Supabase Dashboard SQL Editor
-- Update shipment #18 with real coordinates (Google HQ to Apple Park)
UPDATE shipments
SET 
  -- Pickup: Google Headquarters, Mountain View, CA
  pickup_lat = 37.4220,
  pickup_lng = -122.0841,
  pickup_address = '1600 Amphitheatre Parkway, Mountain View, CA 94043',
  
  -- Delivery: Apple Park, Cupertino, CA
  drop_lat = 37.3346,
  drop_lng = -122.0090,
  drop_address = '1 Apple Park Way, Cupertino, CA 95014',
  
  -- Driver current location (somewhere between Google and Apple)
  driver_current_lat = 37.3861,
  driver_current_lng = -122.0839,
  last_location_update = NOW(),
  
  -- Set status to IN_TRANSIT so map shows
  status = 'IN_TRANSIT'
  
WHERE shipment_id = 18;

-- Verify the update
SELECT 
  shipment_id,
  status,
  pickup_address,
  pickup_lat,
  pickup_lng,
  drop_address,
  drop_lat,
  drop_lng,
  driver_current_lat,
  driver_current_lng
FROM shipments
WHERE shipment_id = 18;
