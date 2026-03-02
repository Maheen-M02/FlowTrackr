# Location Tracking Implementation Plan

## Overview
Implement location-based order tracking with map integration for buyers, sellers, and drivers.

## Requirements

### 1. Buyer - Place Order with Delivery Location
- Add delivery location input when placing order
- Options: Address text, lat/lng coordinates, or map pin
- Use Leaflet map for location selection
- Store delivery location in orders table

### 2. Seller - Confirm Order with Pickup Location
- When confirming order, capture seller's current location
- This becomes the pickup location for shipment
- Store pickup location in shipments table

### 3. Driver - Navigate with Google Maps
- When clicking "Start Trip", open Google Maps
- Show route from pickup to delivery location
- Pass coordinates to Google Maps URL

## Database Changes

### Orders Table
Add columns:
```sql
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_address TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_lat DECIMAL(10, 8);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_lng DECIMAL(11, 8);
```

### Shipments Table
Already has these columns (verify):
- pickup_address
- pickup_lat
- pickup_lng
- drop_address
- drop_lat
- drop_lng

## Frontend Changes

### 1. Buyer Dashboard - Order Placement
**File**: `frontend/src/pages/BuyerDashboard.tsx`

Add location selection modal:
- Text input for address
- Manual lat/lng input
- Leaflet map with click-to-pin
- Geocoding service integration

### 2. Seller Dashboard - Order Confirmation
**File**: `frontend/src/pages/SellerDashboard.tsx`

Add location capture:
- Button to get current location (browser geolocation API)
- Manual address/coordinates input
- Small map preview

### 3. Driver Dashboard - Navigation
**File**: `frontend/src/pages/DriverDashboard.tsx`

Modify "Start Trip" button:
- Open Google Maps with directions
- URL format: `https://www.google.com/maps/dir/?api=1&origin={pickup_lat},{pickup_lng}&destination={drop_lat},{drop_lng}`

## Backend Changes

### 1. Orders API
**File**: `src/modules/orders/orders.controller.ts`

Update `placeOrder` to accept:
- delivery_address
- delivery_lat
- delivery_lng

### 2. Orders Service
**File**: `src/modules/orders/orders.service.ts`

Store delivery location when creating order

### 3. Shipments API
**File**: `src/modules/shipments/shipments.controller.ts`

Update `confirmOrder` endpoint to accept:
- pickup_address
- pickup_lat
- pickup_lng

Copy delivery location from order to shipment drop location

## Implementation Steps

### Phase 1: Database (5 min)
1. Run SQL to add columns to orders table
2. Verify shipments table has location columns

### Phase 2: Backend (15 min)
1. Update order types to include delivery location
2. Update order creation to store delivery location
3. Update shipment creation to use pickup/delivery locations
4. Update order confirmation to accept seller location

### Phase 3: Frontend - Buyer (30 min)
1. Install Leaflet: `npm install leaflet react-leaflet`
2. Create LocationPicker component
3. Add location selection to order placement
4. Update order placement API call

### Phase 4: Frontend - Seller (20 min)
1. Add location capture to order confirmation
2. Use browser geolocation API
3. Update confirm order API call

### Phase 5: Frontend - Driver (10 min)
1. Update Start Trip button
2. Generate Google Maps URL
3. Open in new tab

## Dependencies

### NPM Packages
```bash
cd frontend
npm install leaflet react-leaflet
npm install @types/leaflet --save-dev
```

### Leaflet CSS
Add to `frontend/index.html`:
```html
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
```

## Testing Checklist

- [ ] Buyer can select delivery location on map
- [ ] Buyer can enter address manually
- [ ] Order stores delivery location
- [ ] Seller can capture current location
- [ ] Seller can enter pickup location manually
- [ ] Shipment has correct pickup/delivery coordinates
- [ ] Driver Start Trip opens Google Maps
- [ ] Google Maps shows correct route

## Estimated Time
- Database: 5 minutes
- Backend: 15 minutes
- Frontend: 60 minutes
- Testing: 20 minutes
**Total: ~100 minutes (1.5 hours)**

## Notes
- Use browser geolocation API (requires HTTPS in production)
- Leaflet is lighter than Google Maps for embedding
- Google Maps URL for navigation (no API key needed)
- Store coordinates as DECIMAL(10,8) for lat, DECIMAL(11,8) for lng
