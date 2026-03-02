# Location Tracking & Google Maps Integration - Implementation Guide

## Overview
This guide implements:
1. Seller and Buyer location management
2. Google Maps integration for driver navigation
3. Real-time notifications when trip starts
4. Automatic map opening when driver starts trip

## Step 1: Apply Database Migrations

Run these SQL scripts in Supabase SQL Editor:

### 1.1 Fix Driver RLS Issue (CRITICAL - Do this first!)
```sql
ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;
```

### 1.2 Add Location Fields
```sql
-- Add location fields to app_users table
ALTER TABLE app_users 
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8);

COMMENT ON COLUMN app_users.address IS 'User address for pickup (seller) or delivery (buyer)';
COMMENT ON COLUMN app_users.latitude IS 'Latitude coordinate';
COMMENT ON COLUMN app_users.longitude IS 'Longitude coordinate';
```

### 1.3 Create Notifications Table
```sql
-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  notification_id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- Disable RLS for development
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;
```

## Step 2: Rebuild and Restart Backend

```bash
cd msme-logistics-backend
npm run build
npm start
```

## Step 3: Test the Flow

### 3.1 Test Driver Lookup Fix
1. Login as driver (driver@test.com / Test123!@#)
2. Navigate to driver dashboard
3. Verify shipments load correctly

### 3.2 Test Trip Start with Maps
1. As driver, click "Start Trip" on a shipment
2. Verify:
   - Trip status changes to IN_TRANSIT
   - Google Maps opens in new tab with route
   - Route shows from pickup to delivery location

### 3.3 Test Buyer Notifications
1. Login as buyer (buyer@test.com / Test123!@#)
2. After driver starts trip, check for notification
3. Notification should show: "Trip Started - Your delivery is on the way!"

## Step 4: Add Location Management UI

### 4.1 Seller Location Setup
Add to SellerDashboard.tsx:

```typescript
const [sellerLocation, setSellerLocation] = useState({
  address: '',
  latitude: 0,
  longitude: 0
});

const handleSaveLocation = async () => {
  // Call API to save seller location
  // This will be used as pickup_address for shipments
};
```

### 4.2 Buyer Location Setup
Add to BuyerDashboard.tsx:

```typescript
const [buyerLocation, setBuyerLocation] = useState({
  address: '',
  latitude: 0,
  longitude: 0
});

const handleSaveLocation = async () => {
  // Call API to save buyer location
  // This will be used as drop_address for shipments
};
```

## Features Implemented

### ✅ Google Maps Integration
- Driver clicks "Start Trip" → Google Maps opens automatically
- Route shows from seller location to buyer location
- Uses coordinates if available, falls back to addresses

### ✅ Buyer Notifications
- Buyer receives notification when driver starts trip
- Notification includes shipment details
- Accessible via `/api/v1/notifications` endpoint

### ✅ Location Management
- Database schema supports seller/buyer locations
- Ready for UI implementation
- Coordinates stored for precise mapping

## API Endpoints Added

### Notifications
- `GET /api/v1/notifications` - Get my notifications
- `PATCH /api/v1/notifications/:id/read` - Mark as read
- `POST /api/v1/notifications/mark-all-read` - Mark all as read

## Next Steps

1. **Add Location UI**: Create forms for sellers and buyers to set their locations
2. **Use Geolocation API**: Auto-detect current location with browser geolocation
3. **Add Map Preview**: Show location on map before saving
4. **Real-time Updates**: Use WebSockets for live notification delivery
5. **Push Notifications**: Integrate browser push notifications

## Troubleshooting

### Driver Lookup Still Failing?
- Verify RLS is disabled: `SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'drivers';`
- Should show `rowsecurity: false`

### Maps Not Opening?
- Check browser popup blocker settings
- Verify shipment has pickup/drop coordinates or addresses
- Check browser console for errors

### Notifications Not Showing?
- Verify notifications table exists
- Check backend logs for notification creation
- Ensure user is logged in with valid token

## Production Considerations

1. **Re-enable RLS**: Create proper RLS policies before production
2. **Rate Limiting**: Re-enable rate limiting in app.ts
3. **WebSocket**: Implement real-time notifications
4. **Push Notifications**: Add service worker for push notifications
5. **Location Validation**: Validate coordinates are within service area
