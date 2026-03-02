# Where Buyer Gets the "Driver Nearby" Notification 🚚

## Overview
When a driver is within 500 meters of the delivery location, the buyer receives a notification through the system's notification feature.

## How It Works

### 1. Backend Geofencing Service
**File:** `src/services/geofencing.service.ts`

When the driver updates their location:
```typescript
// Driver updates location via: POST /api/v1/shipments/:id/update-location
// This triggers geofencing check in shipments.service.ts

await geofencingService.processLocationUpdate({
  shipmentId,
  driverLat,
  driverLng
});
```

The geofencing service:
1. Calculates distance between driver and delivery location using Haversine formula
2. If distance ≤ 500 meters AND not yet notified:
   - Creates a notification in the database
   - Sets `proximity_notified = true` on the shipment
   - Prevents duplicate notifications

### 2. Notification Created
**Type:** `DRIVER_NEARBY`
**Title:** "🚚 Driver Nearby!"
**Message:** "Your delivery driver is approximately Xm away from your location. Please be ready to receive your order."

**Metadata includes:**
- shipment_id
- order_id
- distance_meters
- delivery_address

### 3. Buyer Sees Notification in UI

#### Location: BuyerDashboard
**File:** `frontend/src/pages/BuyerDashboard.tsx`

The buyer sees the notification in the **notification bell** (🔔) in the top-right corner of the dashboard.

#### Visual Appearance:
- **Icon:** Orange truck icon 🚚
- **Background:** Orange highlight (bg-orange-100)
- **Badge:** Red badge showing unread count
- **Auto-refresh:** Notifications refresh every 30 seconds

#### Notification Display:
```
┌─────────────────────────────────────┐
│ 🔔 Notifications              [3]   │ ← Bell icon with unread count
└─────────────────────────────────────┘
  ↓ Click to open dropdown
┌─────────────────────────────────────┐
│ Notifications    [Mark all as read] │
├─────────────────────────────────────┤
│ 🚚 Driver Nearby!              ●    │ ← Orange truck icon + unread dot
│ Your delivery driver is             │
│ approximately 450m away from        │
│ your location. Please be ready      │
│ to receive your order.              │
│ 2:30 PM                             │
├─────────────────────────────────────┤
│ ⚡ Trip Started                     │
│ Your delivery is on the way!        │
│ 2:15 PM                             │
└─────────────────────────────────────┘
```

## Testing the Feature

### Prerequisites:
1. Database migration applied (proximity_notified column exists)
2. Backend running on port 3001
3. Frontend running on port 5173

### Test Steps:

#### Step 1: Create and Start a Delivery
```bash
# 1. Login as buyer, place an order
# 2. Login as seller, confirm the order (select pickup/drop locations)
# 3. Login as driver, start the trip
```

#### Step 2: Simulate Driver Approaching
```bash
# Run the test script
node test-geofencing-notification.js
```

Or manually:
```bash
# Login as driver and update location to be within 500m of delivery
curl -X POST http://localhost:3001/api/v1/shipments/:id/update-location \
  -H "Authorization: Bearer DRIVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentLat": 19.053468,
    "currentLng": 72.882158
  }'
```

#### Step 3: Check Buyer Notifications
1. Login as buyer in browser: http://localhost:5173
2. Look at the bell icon (🔔) in top-right corner
3. Should see a red badge with unread count
4. Click the bell to open notifications dropdown
5. Should see "🚚 Driver Nearby!" notification with orange truck icon

### Verify in Database:
```sql
-- Check if notification was created
SELECT * FROM notifications 
WHERE type = 'DRIVER_NEARBY' 
ORDER BY created_at DESC 
LIMIT 1;

-- Check if shipment was marked as notified
SELECT shipment_id, status, proximity_notified 
FROM shipments 
WHERE proximity_notified = true;
```

## Troubleshooting

### Notification Not Appearing?

1. **Check shipment status:**
   - Must be `IN_TRANSIT`
   - Must have valid `drop_lat` and `drop_lng`

2. **Check distance:**
   - Driver must be within 500 meters
   - Use online distance calculator to verify coordinates

3. **Check if already notified:**
   - `proximity_notified` flag prevents duplicate notifications
   - Reset with: `UPDATE shipments SET proximity_notified = false WHERE shipment_id = X;`

4. **Check backend logs:**
   ```bash
   # Look for geofencing logs
   grep "Proximity check" backend-logs.txt
   grep "Proximity notification sent" backend-logs.txt
   ```

5. **Check notification service:**
   ```bash
   # Verify notification was created
   curl -X GET http://localhost:3001/api/v1/notifications \
     -H "Authorization: Bearer BUYER_TOKEN"
   ```

## API Endpoints

### Update Driver Location (triggers geofencing)
```
POST /api/v1/shipments/:id/update-location
Authorization: Bearer DRIVER_TOKEN
Body: {
  "currentLat": 19.053468,
  "currentLng": 72.882158
}
```

### Get Buyer Notifications
```
GET /api/v1/notifications
Authorization: Bearer BUYER_TOKEN
```

### Mark Notification as Read
```
PATCH /api/v1/notifications/:id/read
Authorization: Bearer BUYER_TOKEN
```

## Configuration

### Proximity Threshold
**Default:** 500 meters
**Location:** `src/services/geofencing.service.ts`

To change:
```typescript
private readonly PROXIMITY_THRESHOLD_METERS = 500; // Change this value
```

### Notification Refresh Rate
**Default:** 30 seconds
**Location:** `frontend/src/pages/BuyerDashboard.tsx`

```typescript
staleTime: 30000, // 30 seconds
```

## Summary

✅ **Backend:** Geofencing service calculates distance and creates notifications
✅ **Database:** Notifications stored with type `DRIVER_NEARBY`
✅ **Frontend:** BuyerDashboard displays notifications in bell dropdown with orange truck icon
✅ **Real-time:** Notifications refresh every 30 seconds automatically
✅ **User Experience:** Clear visual indicator with unread badge and distinctive truck icon

The buyer will see the notification in the **bell icon (🔔)** at the top-right of their dashboard!
