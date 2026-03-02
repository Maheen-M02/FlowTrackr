# Buyer Notification Summary - "Driver Nearby" Feature

## Quick Answer
**The buyer sees the "Driver Nearby" notification in the BELL ICON (🔔) at the top-right corner of their dashboard.**

## Visual Location

```
┌────────────────────────────────────────────────────────────┐
│  Buyer Dashboard                              🔔 [3]  Logout│ ← HERE!
└────────────────────────────────────────────────────────────┘
                                                   ↑
                                    Click here to see notifications
```

## What Happens

### 1. Driver Updates Location
- Driver is delivering an order
- Driver's location is tracked in real-time
- Every location update triggers a geofencing check

### 2. Geofencing Check (Backend)
- System calculates distance between driver and delivery location
- If distance ≤ 500 meters:
  - Creates notification for buyer
  - Marks shipment as `proximity_notified = true`
  - Prevents duplicate notifications

### 3. Buyer Gets Notified
- Notification appears in bell icon dropdown
- Red badge shows unread count
- Orange truck icon (🚚) for "Driver Nearby" notifications
- Auto-refreshes every 30 seconds

## Notification Content

**Title:** 🚚 Driver Nearby!

**Message:** Your delivery driver is approximately 450m away from your location. Please be ready to receive your order.

**Icon:** Orange truck (🚚)

**Metadata:**
- Shipment ID
- Order ID
- Distance in meters
- Delivery address

## How to Test

### Option 1: Automated Test
```bash
node test-geofencing-notification.js
```

### Option 2: Manual Test
1. Create an order (buyer)
2. Confirm order with locations (seller)
3. Start trip (driver)
4. Update driver location to within 500m of delivery
5. Check buyer's bell icon - should show notification

### Option 3: Direct API Test
```bash
# As driver, update location
curl -X POST http://localhost:3001/api/v1/shipments/21/update-location \
  -H "Authorization: Bearer DRIVER_TOKEN" \
  -d '{"currentLat": 19.053468, "currentLng": 72.882158}'

# As buyer, check notifications
curl -X GET http://localhost:3001/api/v1/notifications \
  -H "Authorization: Bearer BUYER_TOKEN"
```

## Files Involved

### Backend
- `src/services/geofencing.service.ts` - Calculates distance, creates notification
- `src/modules/shipments/shipments.service.ts` - Calls geofencing on location update
- `src/modules/notifications/notifications.service.ts` - Creates notification record

### Frontend
- `frontend/src/pages/BuyerDashboard.tsx` - Displays notifications in bell dropdown
- `frontend/src/services/notifications.service.ts` - Fetches notifications from API

### Database
- `notifications` table - Stores notification records
- `shipments.proximity_notified` - Prevents duplicate notifications

## Current Status

✅ Backend geofencing service implemented
✅ Notification creation working
✅ Frontend notification UI with truck icon
✅ Auto-refresh every 30 seconds
✅ Unread badge indicator
✅ Mark as read functionality

⚠️ Database migration needs to be applied manually (see APPLY_GEOFENCING_MIGRATION.md)

## Next Steps

1. Apply database migration:
   ```sql
   ALTER TABLE shipments ADD COLUMN IF NOT EXISTS proximity_notified BOOLEAN DEFAULT FALSE;
   CREATE INDEX IF NOT EXISTS idx_shipments_status_proximity ON shipments(status, proximity_notified) WHERE status = 'IN_TRANSIT';
   ```

2. Test with a real delivery:
   - Place order
   - Confirm with locations
   - Start trip
   - Update driver location near delivery
   - Check buyer's bell icon

3. Optional enhancements:
   - Push notifications (browser notifications API)
   - Sound alert when notification arrives
   - Toast notification popup
   - SMS/Email notifications
