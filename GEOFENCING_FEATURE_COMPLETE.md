# Geofencing Feature - Driver Proximity Notifications

## Overview
Implemented automatic buyer notifications when driver is within 500 meters of delivery location using geofencing technology.

## How It Works

### 1. Driver Location Tracking
- Driver's location is updated when they start a trip
- Location can be updated continuously via `/api/v1/shipments/:id/update-location` endpoint
- Only works for shipments with status `IN_TRANSIT`

### 2. Proximity Detection
- Uses Haversine formula to calculate distance between driver and delivery location
- Threshold: 500 meters (configurable)
- Checks proximity on every location update
- Only triggers once per shipment (prevents spam)

### 3. Notification Trigger
- When driver enters 500m radius:
  - Buyer receives notification: "🚚 Driver Nearby! Your delivery driver is approximately Xm away..."
  - Notification includes distance, delivery address, order details
  - `proximity_notified` flag set to prevent duplicate notifications

## Implementation Details

### Backend Components

#### 1. Geofencing Service (`src/services/geofencing.service.ts`)
```typescript
class GeofencingService {
  - PROXIMITY_THRESHOLD_METERS = 500
  - calculateDistance(lat1, lng1, lat2, lng2): number
  - checkProximityAndNotify(locationUpdate): Promise<void>
  - processLocationUpdate(locationUpdate): Promise<void>
}
```

**Key Methods:**
- `calculateDistance()`: Haversine formula for accurate distance calculation
- `checkProximityAndNotify()`: Main logic for proximity detection
- `processLocationUpdate()`: Entry point called by shipments service

#### 2. Database Migration (`migrations/013_add_proximity_notification.sql`)
```sql
ALTER TABLE shipments 
ADD COLUMN proximity_notified BOOLEAN DEFAULT FALSE;

CREATE INDEX idx_shipments_status_proximity 
ON shipments(status, proximity_notified) 
WHERE status = 'IN_TRANSIT';
```

#### 3. Shipments Service Integration
Updated `updateDriverLocation()` method to trigger geofencing:
```typescript
// After updating location in database
geofencingService.processLocationUpdate({
  shipmentId: parseInt(shipmentId),
  driverLat: currentLat,
  driverLng: currentLng,
}).catch(error => {
  logger.error('Geofencing check failed', { shipmentId, error });
});
```

### API Endpoints

#### Update Driver Location
```
POST /api/v1/shipments/:id/update-location
Authorization: Bearer <driver_token>

Body:
{
  "currentLat": 28.6139,
  "currentLng": 77.2090
}

Response:
{
  "success": true,
  "message": "Location updated successfully"
}
```

**Triggers:**
1. Updates shipment location in database
2. Calculates distance to delivery location
3. If within 500m and not yet notified:
   - Sends notification to buyer
   - Sets `proximity_notified = true`

### Notification Details

**Type:** `DRIVER_NEARBY`

**Title:** "🚚 Driver Nearby!"

**Message:** "Your delivery driver is approximately {distance}m away from your location. Please be ready to receive your order."

**Metadata:**
```json
{
  "shipment_id": 123,
  "order_id": 456,
  "distance_meters": 450,
  "delivery_address": "123 Main St, City"
}
```

## Setup Instructions

### 1. Apply Database Migration

**Option A: Using Supabase SQL Editor (Recommended)**

1. Go to your Supabase Dashboard → SQL Editor
2. Create a new query
3. Copy and paste this SQL:

```sql
ALTER TABLE shipments 
ADD COLUMN IF NOT EXISTS proximity_notified BOOLEAN DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_shipments_status_proximity 
ON shipments(status, proximity_notified) 
WHERE status = 'IN_TRANSIT';
```

4. Click "Run"
5. Done! ✅

**Option B: Using Migration Script**
```bash
node apply-geofencing-migration.js
```

This adds:
- `proximity_notified` column to `shipments` table
- Index for efficient querying

### 2. Restart Backend
```bash
# Stop current backend (if running)
# Start backend
npm run dev
```

The geofencing feature is now active!

### 3. Test the Feature

#### Test Scenario 1: Driver Starts Trip
```bash
# 1. Login as driver
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"driver@test.com","password":"Test123!@#"}'

# 2. Start trip with initial location
curl -X POST http://localhost:3001/api/v1/shipments/1/start-trip \
  -H "Authorization: Bearer <driver_token>" \
  -H "Content-Type: application/json" \
  -d '{"currentLat":28.6139,"currentLng":77.2090}'
```

#### Test Scenario 2: Driver Updates Location (Near Delivery)
```bash
# Update location to within 500m of delivery
curl -X POST http://localhost:3001/api/v1/shipments/1/update-location \
  -H "Authorization: Bearer <driver_token>" \
  -H "Content-Type: application/json" \
  -d '{"currentLat":28.6145,"currentLng":77.2095}'
```

#### Test Scenario 3: Check Buyer Notifications
```bash
# Login as buyer
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"buyer@test.com","password":"Test123!@#"}'

# Get notifications
curl -X GET http://localhost:3001/api/v1/notifications \
  -H "Authorization: Bearer <buyer_token>"
```

Expected notification:
```json
{
  "notification_id": 123,
  "type": "DRIVER_NEARBY",
  "title": "🚚 Driver Nearby!",
  "message": "Your delivery driver is approximately 450m away...",
  "read": false,
  "metadata": {
    "shipment_id": 1,
    "order_id": 1,
    "distance_meters": 450,
    "delivery_address": "..."
  }
}
```

## Configuration

### Adjust Proximity Threshold
Edit `src/services/geofencing.service.ts`:
```typescript
private readonly PROXIMITY_THRESHOLD_METERS = 500; // Change to desired distance
```

### Notification Customization
Edit `sendProximityNotification()` method in geofencing service to customize:
- Notification title
- Message format
- Metadata included

## Performance Considerations

### 1. Async Processing
- Geofencing check runs asynchronously (doesn't block location update)
- Errors in geofencing don't affect location update success

### 2. Database Optimization
- Index on `(status, proximity_notified)` for fast queries
- Only checks shipments with `status = 'IN_TRANSIT'`
- Skips already-notified shipments

### 3. Distance Calculation
- Haversine formula: O(1) complexity
- Accurate for distances up to ~1000km
- No external API calls required

## Testing Checklist

- [ ] Migration applied successfully
- [ ] Driver can start trip with location
- [ ] Driver can update location during trip
- [ ] Proximity notification sent when within 500m
- [ ] Notification only sent once per shipment
- [ ] Notification includes correct distance
- [ ] Buyer receives notification in real-time
- [ ] No notification sent if already notified
- [ ] No notification sent for completed shipments

## Troubleshooting

### Notification Not Sent
1. Check shipment status is `IN_TRANSIT`
2. Verify delivery location has coordinates (`drop_lat`, `drop_lng`)
3. Check `proximity_notified` flag is `false`
4. Verify distance calculation (check logs)

### Distance Calculation Issues
1. Ensure coordinates are valid (-90 to 90 for lat, -180 to 180 for lng)
2. Check Haversine formula implementation
3. Verify Earth radius constant (6371 km)

### Performance Issues
1. Check database index exists
2. Monitor geofencing service logs
3. Ensure async processing is working

## Future Enhancements

1. **Real-time Updates**: WebSocket integration for live tracking
2. **Multiple Thresholds**: Notify at 1km, 500m, 100m
3. **ETA Calculation**: Estimate arrival time based on speed
4. **Route Optimization**: Suggest optimal route to delivery
5. **Traffic Integration**: Consider traffic conditions
6. **Geofence Zones**: Define custom delivery zones
7. **Analytics**: Track average delivery times, distances

## Status
✅ Complete - Geofencing feature implemented and ready for testing
