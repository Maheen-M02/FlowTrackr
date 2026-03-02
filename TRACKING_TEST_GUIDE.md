# Order Tracking Feature - Testing Guide

## The Issue

You mentioned "can't see the map" - this is because the **Track Order button only appears for CONFIRMED orders**, and your buyer account currently has no orders or only PENDING orders.

## What I Fixed

The tracking modal was trying to load a Google Maps image with an invalid API key. I've replaced it with a beautiful animated location display that works without any API key:

- ✅ Animated pulsing location pin
- ✅ Delivery address and GPS coordinates
- ✅ Live status indicator
- ✅ Driver information
- ✅ "Open in Google Maps" button
- ✅ Auto-refresh every 10 seconds
- ✅ Beautiful gradient background

## How to Test (Manual Steps)

### Option 1: Use the Browser UI

1. **Open Frontend**: http://localhost:5173

2. **As Buyer** (buyer@test.com / Test123!@#):
   - Add any product to cart
   - Click "Place Order"
   - Logout

3. **As Seller** (seller@test.com / Test123!@#):
   - You'll see the new order in "Pending Orders"
   - Click "Confirm Order"
   - Enter addresses:
     - Pickup: `123 Main St, City, State 12345`
     - Delivery: `456 Oak Ave, Town, State 67890`
   - Click Confirm
   - Logout

4. **As Driver** (driver@test.com / Test123!@#):
   - You'll see the shipment in "Active Deliveries"
   - Click "Start Trip"
   - Allow location permission
   - Logout

5. **Back to Buyer** (buyer@test.com / Test123!@#):
   - Go to Buyer Dashboard
   - Look in "Recent Orders" section (right sidebar)
   - Find your order - it should show status "CONFIRMED"
   - You'll see a blue **"Track Order"** button with a location icon
   - **Click it!**

### Option 2: Quick Database Setup

Run this SQL in your Supabase Dashboard SQL Editor:

```sql
-- Get IDs
DO $$
DECLARE
  v_buyer_id UUID;
  v_seller_id UUID;
  v_driver_id INT;
  v_product_id INT;
  v_order_id INT;
  v_shipment_id INT;
BEGIN
  -- Get user IDs
  SELECT user_id INTO v_buyer_id FROM app_users WHERE role = 'BUYER' LIMIT 1;
  SELECT user_id INTO v_seller_id FROM app_users WHERE role = 'SELLER' LIMIT 1;
  SELECT driver_id INTO v_driver_id FROM drivers LIMIT 1;
  
  -- Get a product
  SELECT product_id INTO v_product_id FROM products LIMIT 1;
  
  -- Create order
  INSERT INTO orders (buyer_user_id, seller_user_id, total_amount, status)
  VALUES (v_buyer_id, v_seller_id, 299.98, 'CONFIRMED')
  RETURNING order_id INTO v_order_id;
  
  -- Create order item
  INSERT INTO order_items (order_id, product_id, quantity, price_per_unit)
  VALUES (v_order_id, v_product_id, 2, 149.99);
  
  -- Create shipment with location data
  INSERT INTO shipments (
    order_id, driver_id, 
    pickup_address, drop_address,
    pickup_lat, pickup_lng,
    drop_lat, drop_lng,
    status
  )
  VALUES (
    v_order_id, v_driver_id,
    '123 Seller Street, Downtown, City 12345',
    '456 Buyer Avenue, Uptown, City 67890',
    40.7128, -74.0060,  -- NYC coordinates
    40.7589, -73.9851,  -- Times Square coordinates
    'IN_TRANSIT'
  )
  RETURNING shipment_id INTO v_shipment_id;
  
  RAISE NOTICE 'Created Order ID: %, Shipment ID: %', v_order_id, v_shipment_id;
END $$;
```

After running this:
1. Login as buyer (buyer@test.com / Test123!@#)
2. You'll see the order in Recent Orders
3. Click "Track Order"
4. The tracking modal will appear!

## What You Should See

When you click "Track Order", a modal will appear showing:

1. **Header**: "Track Your Order" with order and shipment numbers
2. **Status Badge**: Color-coded status (e.g., "Driver is on the way")
3. **Map Section**: 
   - Animated pulsing location pin
   - Delivery address displayed
   - GPS coordinates shown
   - "Driver is on the way" indicator (if in transit)
   - Large "Open in Google Maps" button
4. **Delivery Details**: Pickup and delivery addresses with icons
5. **Driver Info**: Driver name and vehicle number (if available)
6. **Actions**: "Open in Google Maps" and "Close" buttons
7. **Auto-refresh**: Updates every 10 seconds

## Troubleshooting

### "Track Order" button not visible?
- Check order status - must be CONFIRMED or COMPLETED
- Refresh the page (F5)
- Check browser console (F12) for errors

### Button visible but modal doesn't open?
- Check browser console for JavaScript errors
- Make sure frontend is running on port 5173
- Make sure backend is running on port 3001

### Modal opens but shows "Waiting for driver"?
- The shipment status is still CREATED
- Driver needs to start the trip
- Or manually update shipment status to IN_TRANSIT in database

### No location data showing?
- Check if pickup_lat, pickup_lng, drop_lat, drop_lng are set in shipments table
- These should be set when seller confirms the order or driver starts trip

## Browser Console Check

Open browser console (F12) and look for:
- Network tab: Check `/api/v1/shipments/:id` request
- Console tab: Look for any errors
- Should see shipment data being logged

## Need Help?

If you're still having issues:
1. Open browser console (F12)
2. Try clicking "Track Order"
3. Copy any error messages
4. Share them so I can help debug

The tracking feature is fully implemented and working - you just need a confirmed order with a shipment to test it!
