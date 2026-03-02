# Test Location Picker Feature - Quick Guide

## Prerequisites
- ✅ Backend running on port 3001
- ✅ Frontend running on port 5173
- ✅ Test users created (buyer, seller, driver)
- ✅ Migration 011 applied (location tracking columns)

## Test Credentials
```
Buyer:  buyer@test.com / Test123!@#
Seller: seller@test.com / Test123!@#
Driver: driver@test.com / Test123!@#
```

## Complete Test Flow

### Step 1: Place Order (As Buyer)
1. Open browser: `http://localhost:5173`
2. Login as buyer
3. Add products to cart
4. Click "Place Order"
5. Order created with PENDING status

### Step 2: Confirm Order with Locations (As Seller)
1. Logout and login as seller
2. Go to "Pending Orders" section
3. Click "Confirm" button on the order
4. **Location Picker Modal Opens**

#### Select Pickup Location:
- Modal title: "Select Pickup Location"
- Subtitle: "Where should the driver pick up the order?"
- Options:
  - **Option A**: Click "Use My Location" button
    - Browser will ask for location permission
    - Allow access
    - Map centers on your current GPS location
  - **Option B**: Click anywhere on the map
    - Zoom in/out using +/- buttons
    - Pan by dragging the map
    - Click exact pickup spot
- You'll see:
  - Green checkmark with address
  - GPS coordinates displayed
- Click "Confirm Location"

#### Select Delivery Location:
- Modal title: "Select Delivery Location"
- Subtitle: "Where should the driver deliver the order?"
- Green banner shows: "✓ Pickup location set"
- Same process as pickup location
- Click "Confirm Location"

#### Result:
- Order status changes to CONFIRMED
- Shipment created with real GPS coordinates
- Success message: "Order confirmed successfully with locations!"

### Step 3: Start Trip (As Driver)
1. Logout and login as driver
2. Find the assigned shipment
3. Click "Start Trip"
4. Allow location access when prompted
5. Driver's current GPS location captured
6. Google Maps opens with directions

### Step 4: Track Order (As Buyer)
1. Logout and login as buyer
2. Find the confirmed order
3. Click "Track Order" button
4. **Beautiful Leaflet Map Appears!**

#### What You'll See:
- 🟢 **Green Pin**: Pickup location (where you selected)
- 🔵 **Blue Circle**: Driver's current location
- 🔴 **Red Pin**: Delivery location (where you selected)
- **Blue Dashed Line**: Route connecting all points
- **Interactive Map**: Zoom, pan, click markers for details
- **Auto-refresh**: Updates every 10 seconds

#### Map Controls:
- Click markers to see popup with address
- Zoom in/out with +/- buttons
- Pan by dragging
- "Open in Google Maps" button for full navigation

## Expected Results

### Before Location Picker
```
Pickup: "Seller Location" (0, 0)
Delivery: "Buyer Location" (0, 0)
Map: Shows placeholder "Map will be available..."
```

### After Location Picker
```
Pickup: "123 Main St, City" (28.6139, 77.2090)
Delivery: "456 Oak Ave, City" (28.5355, 77.3910)
Map: Shows interactive map with all 3 markers
```

## Troubleshooting

### Issue: Location Picker Modal Not Showing
**Solution**: 
- Clear browser cache
- Refresh page
- Check browser console for errors
- Verify LocationPicker.tsx was created

### Issue: "Use My Location" Not Working
**Solution**:
- Ensure you're using HTTPS or localhost
- Check browser location permissions
- Try manual map click instead
- Check browser console for geolocation errors

### Issue: Map Shows Blank
**Solution**:
- Check internet connection (needs OpenStreetMap tiles)
- Verify Leaflet CSS is loaded
- Check browser console for errors
- Try refreshing the page

### Issue: Address Shows Coordinates Only
**Solution**:
- Reverse geocoding may have failed
- This is normal, coordinates are still valid
- Map tracking will still work
- Consider using paid geocoding service for production

### Issue: Old Orders Still Show (0, 0)
**Solution**:
- This is expected - old orders don't have coordinates
- Create a NEW order to test the feature
- Or update old shipment with SQL:
```sql
UPDATE shipments
SET 
  pickup_lat = 28.6139,
  pickup_lng = 77.2090,
  pickup_address = 'Your Pickup Address',
  drop_lat = 28.5355,
  drop_lng = 77.3910,
  drop_address = 'Your Delivery Address'
WHERE shipment_id = YOUR_SHIPMENT_ID;
```

## Visual Indicators

### Location Picker Modal
```
┌─────────────────────────────────────┐
│ Select Pickup Location         [X] │
│ Order #123                          │
├─────────────────────────────────────┤
│ [📍 Use My Location]                │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ │      Interactive Map            │ │
│ │      (Click to select)          │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ✓ Selected Location                │
│ 123 Main Street, City               │
│ Coordinates: 28.6139, 77.2090       │
│                                     │
│ [✓ Confirm Location]                │
└─────────────────────────────────────┘
```

### Tracking Map
```
┌─────────────────────────────────────┐
│ Track Your Order               [X] │
│ Order #123 • Shipment #45           │
├─────────────────────────────────────┤
│ [On the way to you!]                │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │  🟢 Pickup                      │ │
│ │    \                            │ │
│ │     \  (dashed line)            │ │
│ │      \                          │ │
│ │       🔵 Driver                 │ │
│ │         \                       │ │
│ │          \                      │ │
│ │           🔴 Delivery           │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 📍 Pickup: 123 Main St              │
│ 🏠 Delivery: 456 Oak Ave            │
│ 👤 Driver: John Doe                 │
│                                     │
│ [🗺️ Open in Google Maps]           │
│ [Close]                             │
└─────────────────────────────────────┘
```

## Success Criteria

✅ Location picker modal opens when confirming order
✅ Can select location by clicking map
✅ Can use "Use My Location" button
✅ Address is displayed after selection
✅ Both pickup and delivery locations captured
✅ Order confirmed with real GPS coordinates
✅ Tracking map shows all 3 markers correctly
✅ Route line connects the points
✅ Map is interactive (zoom, pan, click)
✅ Auto-refresh works every 10 seconds

## Performance Notes

- Map tiles load from OpenStreetMap (free)
- Reverse geocoding uses Nominatim (rate limited)
- Geolocation API is browser-native (fast)
- Map renders smoothly with Leaflet
- No backend calls during location selection
- Only sends data when confirming

## Next Steps After Testing

1. ✅ Verify feature works end-to-end
2. Consider adding address autocomplete
3. Add saved locations feature
4. Implement buyer location selection during order placement
5. Add route preview with distance/time estimates
6. Consider paid geocoding service for production

## Support

If you encounter issues:
1. Check browser console for errors
2. Verify backend is running (port 3001)
3. Verify frontend is running (port 5173)
4. Check database migration 011 is applied
5. Review LOCATION_PICKER_IMPLEMENTATION.md for details

Happy testing! 🎉
