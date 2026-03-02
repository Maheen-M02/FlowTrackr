# Quick Start: Maps & Notifications

## 🚨 CRITICAL FIRST STEP

Run this SQL in Supabase SQL Editor to fix driver lookup:

```sql
ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;
```

## 🗺️ What's New

### 1. Google Maps Auto-Open
When driver clicks "Start Trip":
- ✅ Google Maps opens automatically in new tab
- ✅ Shows route from pickup to delivery
- ✅ Ready for navigation

### 2. Buyer Notifications
When driver starts trip:
- ✅ Buyer gets instant notification
- ✅ "Trip Started - Your delivery is on the way!"
- ✅ Includes shipment details

### 3. Location Support
- ✅ Database ready for seller/buyer locations
- ✅ Coordinates stored for precise mapping
- ✅ Address fallback if no coordinates

## 🚀 Start Backend

```bash
cd msme-logistics-backend
npm start
```

## 🧪 Test It

1. **Login as Seller** → Confirm an order
2. **Login as Driver** → Click "Start Trip"
   - Google Maps should open
   - Route displayed
3. **Login as Buyer** → Check notifications
   - Should see "Trip Started" notification

## 📡 New API Endpoints

```
GET    /api/v1/notifications           # Get my notifications
PATCH  /api/v1/notifications/:id/read  # Mark as read
POST   /api/v1/notifications/mark-all-read  # Mark all read
```

## 🔧 Files Changed

Backend:
- ✅ Notification system added
- ✅ Google Maps integration in driver flow
- ✅ Trip start sends buyer notification

Frontend:
- ✅ Driver dashboard opens Google Maps
- ✅ Notification service created
- ✅ Ready for notification UI

## 📝 TODO

- [ ] Add location forms for sellers/buyers
- [ ] Display notifications in buyer dashboard
- [ ] Add notification bell icon
- [ ] Use browser geolocation API
- [ ] Add map preview when setting location

## 🐛 Troubleshooting

**Maps not opening?**
- Check browser popup blocker
- Verify shipment has addresses

**Notifications not working?**
- Run the SQL migrations above
- Check backend logs
- Verify token is valid

**Driver lookup failing?**
- Run: `ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;`
- Restart backend
