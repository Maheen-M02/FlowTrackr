# Enhanced Driver Dashboard - Implementation Guide

## Overview
This guide outlines how to create a comprehensive driver dashboard with delivery management, navigation, and real-time tracking features, inspired by the msme-smart-logistics driver portal.

## Current Status
- ✅ Basic driver dashboard exists with shipment status updates
- ✅ OTP verification for delivery completion
- ✅ Shipment lifecycle management (CREATED → ACCEPTED → IN_TRANSIT → DELIVERED → COMPLETED)
- ❌ No auto-assignment of drivers when seller confirms order
- ❌ No delivery address/location fields
- ❌ No Google Maps integration
- ❌ No enhanced UI with stats and priority indicators
- ❌ No delivery history or payment tracking

## Required Changes

### 1. Database Schema Updates

Run this SQL in Supabase SQL Editor:

```sql
-- Add delivery address fields to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS delivery_address TEXT,
ADD COLUMN IF NOT EXISTS delivery_latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS delivery_longitude DECIMAL(11, 8),
ADD COLUMN IF NOT EXISTS delivery_instructions TEXT,
ADD COLUMN IF NOT EXISTS payment_mode VARCHAR(20) DEFAULT 'online' CHECK (payment_mode IN ('cod', 'online'));

-- Add priority field to shipments
ALTER TABLE shipments
ADD COLUMN IF NOT EXISTS priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high'));

-- Comments
COMMENT ON COLUMN orders.delivery_address IS 'Full delivery address as text';
COMMENT ON COLUMN orders.delivery_latitude IS 'Delivery location latitude for map navigation';
COMMENT ON COLUMN orders.delivery_longitude IS 'Delivery location longitude for map navigation';
COMMENT ON COLUMN orders.delivery_instructions IS 'Special delivery instructions from buyer';
COMMENT ON COLUMN orders.payment_mode IS 'Payment method: cod (cash on delivery) or online';
COMMENT ON COLUMN shipments.priority IS 'Delivery priority: low, medium, high';
```

### 2. Backend API Enhancements

#### A. Update Orders Controller - Auto-create Shipment on Confirm

When seller confirms an order, automatically:
1. Create a shipment
2. Assign to an available driver
3. Set pickup/delivery addresses

```typescript
// In orders.controller.ts confirmOrder method
async confirmOrder(req, res, next) {
  try {
    const { orderId } = req.params;
    const sellerId = req.user.userId;
    
    // Confirm order
    const order = await this.orderService.confirmOrder(orderId, sellerId);
    
    // Auto-create shipment and assign driver
    const availableDriver = await this.driverService.getAvailableDriver();
    if (!availableDriver) {
      throw new AppError(400, 'No drivers available');
    }
    
    // Get order details for addresses
    const orderDetails = await this.orderService.getOrderById(orderId);
    
    const shipment = await this.shipmentService.createShipment(
      orderId,
      availableDriver.driver_id,
      {
        pickup_address: orderDetails.seller_address || 'Seller Location',
        drop_address: orderDetails.delivery_address || 'Buyer Location',
        pickup_lat: orderDetails.seller_latitude || 0,
        pickup_lng: orderDetails.seller_longitude || 0,
        drop_lat: orderDetails.delivery_latitude || 0,
        drop_lng: orderDetails.delivery_longitude || 0,
      }
    );
    
    res.status(200).json({
      success: true,
      data: { order, shipment },
    });
  } catch (error) {
    next(error);
  }
}
```

#### B. Add Driver-Specific Shipment Endpoints

```typescript
// New endpoints in shipments.routes.ts
router.get('/driver/my-deliveries', shipmentsController.getMyDeliveries);
router.get('/driver/history', shipmentsController.getDeliveryHistory);
router.get('/driver/stats', shipmentsController.getDriverStats);
router.post('/:shipmentId/start-trip', shipmentsController.startTrip);
router.post('/:shipmentId/complete-delivery', shipmentsController.completeDelivery);
router.post('/:shipmentId/report-issue', shipmentsController.reportIssue);
```

#### C. Implement Controller Methods

```typescript
// In shipments.controller.ts

getMyDeliveries = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const shipments = await this.shipmentService.getActiveShipmentsByDriver(driverId);
    
    // Enrich with order details
    const enrichedShipments = await Promise.all(
      shipments.map(async (shipment) => {
        const order = await this.orderService.getOrderById(shipment.order_id);
        const items = await this.orderRepository.getOrderItems(shipment.order_id);
        return {
          ...shipment,
          order,
          items,
        };
      })
    );
    
    res.status(200).json({
      success: true,
      data: enrichedShipments,
    });
  } catch (error) {
    next(error);
  }
};

startTrip = async (req, res, next) => {
  try {
    const { shipmentId } = req.params;
    const { currentLocation } = req.body; // { latitude, longitude }
    const driverId = req.user.userId;
    
    // Update shipment to IN_TRANSIT
    const shipment = await this.shipmentService.updateStatus(
      shipmentId,
      driverId,
      ShipmentStatus.IN_TRANSIT
    );
    
    // Log start location (optional - for tracking)
    // await this.trackingService.logLocation(shipmentId, currentLocation);
    
    res.status(200).json({
      success: true,
      data: shipment,
    });
  } catch (error) {
    next(error);
  }
};

getDriverStats = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const stats = await this.shipmentService.getDriverStats(driverId);
    
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
```

### 3. Frontend Components

#### A. Enhanced Driver Dashboard Structure

```
frontend/src/pages/driver/
├── DriverDashboard.tsx          # Main dashboard with stats
├── components/
│   ├── OrdersList.tsx           # List of assigned deliveries
│   ├── DeliveryView.tsx         # Detailed delivery view
│   ├── DeliveryMap.tsx          # Google Maps integration
│   ├── DriverActions.tsx        # Action buttons (start, complete, report)
│   ├── OrderHistory.tsx         # Past deliveries
│   └── StatsCards.tsx           # Total, pending, completed stats
└── services/
    └── driver.service.ts        # Driver-specific API calls
```

#### B. Key Features to Implement

1. **Stats Dashboard**
   - Total deliveries today
   - Pending deliveries
   - Completed deliveries
   - Color-coded cards

2. **Orders List**
   - Priority indicators (high/medium/low)
   - Payment mode badges (COD/Online)
   - Status badges
   - Delivery address preview
   - Tap to view details

3. **Delivery View**
   - Full delivery address
   - Google Maps with route
   - Delivery instructions
   - Order items list
   - Action buttons:
     - Start Trip (opens Google Maps navigation)
     - Complete Delivery (with OTP)
     - Report Issue

4. **Google Maps Integration**
   ```typescript
   const handleStartTrip = async () => {
     // Get current location
     const currentLocation = await getCurrentLocation();
     
     // Open Google Maps with navigation
     const origin = `${currentLocation.latitude},${currentLocation.longitude}`;
     const destination = `${order.delivery_latitude},${order.delivery_longitude}`;
     const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
     
     window.open(mapsUrl, '_blank');
     
     // Update status to IN_TRANSIT
     await driverService.startTrip(shipmentId, currentLocation);
   };
   ```

5. **Mobile-First Design**
   - Large touch targets
   - Bottom navigation
   - Swipe gestures
   - Responsive layout

### 4. Buyer Dashboard Updates

Add delivery address fields to order creation:

```typescript
// In BuyerDashboard.tsx
const [deliveryInfo, setDeliveryInfo] = useState({
  address: '',
  latitude: 0,
  longitude: 0,
  instructions: '',
  paymentMode: 'online' as 'cod' | 'online',
});

// In order creation
await ordersService.create({
  items: cartItems,
  delivery_address: deliveryInfo.address,
  delivery_latitude: deliveryInfo.latitude,
  delivery_longitude: deliveryInfo.longitude,
  delivery_instructions: deliveryInfo.instructions,
  payment_mode: deliveryInfo.paymentMode,
});
```

### 5. Testing Workflow

1. **Buyer** places order with delivery address
2. **Seller** confirms order
3. **System** auto-creates shipment and assigns driver
4. **Driver** sees new delivery in dashboard
5. **Driver** taps "Start Trip" → Opens Google Maps
6. **Driver** navigates to location
7. **Driver** taps "Complete Delivery"
8. **System** generates OTP, shows to driver
9. **Driver** collects OTP from customer
10. **Driver** enters OTP and completes delivery
11. **System** updates inventory, creates payment, marks order complete

## Implementation Priority

### Phase 1 (Essential - 2-3 hours)
1. ✅ Run database migration (5 min)
2. ✅ Update orders controller to auto-create shipment (30 min)
3. ✅ Add driver service methods (30 min)
4. ✅ Create basic enhanced driver dashboard UI (1 hour)
5. ✅ Add Google Maps navigation (30 min)

### Phase 2 (Enhanced - 1-2 hours)
1. ✅ Add delivery history view
2. ✅ Add stats dashboard
3. ✅ Add priority indicators
4. ✅ Add payment mode badges
5. ✅ Mobile-responsive design

### Phase 3 (Advanced - Optional)
1. Real-time location tracking
2. Push notifications
3. Route optimization
4. Delivery proof (photo upload)
5. Customer ratings

## Quick Start Commands

```bash
# 1. Apply database migration
# Copy migrations/006_add_delivery_fields.sql to Supabase SQL Editor and run

# 2. Rebuild backend
cd msme-logistics-backend
npm run build

# 3. Restart backend
npm run dev

# 4. Rebuild frontend
cd frontend
npm run build

# 5. Start frontend
npm run dev
```

## API Documentation

### Driver Endpoints

```
GET /api/v1/shipments/driver/my-deliveries
Response: {
  success: true,
  data: [
    {
      shipment_id: "123",
      order_id: "456",
      status: "CREATED",
      priority: "high",
      delivery_address: "123 Main St",
      delivery_latitude: 19.0760,
      delivery_longitude: 72.8777,
      payment_mode: "cod",
      items: [...],
      otp_code: "123456"
    }
  ]
}

POST /api/v1/shipments/:id/start-trip
Body: {
  currentLocation: {
    latitude: 19.0760,
    longitude: 72.8777
  }
}

POST /api/v1/shipments/:id/complete-delivery
Body: {
  otp: "123456"
}

GET /api/v1/shipments/driver/stats
Response: {
  success: true,
  data: {
    total: 10,
    pending: 3,
    completed: 7
  }
}
```

## Notes

- Google Maps API key not required for basic navigation (uses google.com/maps)
- For production, consider adding Google Maps JavaScript API for embedded maps
- OTP system already implemented in backend
- Driver assignment can be random or based on availability/location
- Consider adding driver location tracking for better assignment

## Next Steps

1. Apply database migration
2. Implement auto-shipment creation on order confirm
3. Build enhanced driver dashboard UI
4. Test complete workflow
5. Add delivery address fields to buyer order form
6. Deploy and test with real users
