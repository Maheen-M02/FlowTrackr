# Quick Start: Frontend + Backend

## Prerequisites

- Backend is set up and test users are created
- Node.js 18+ installed

## Start the Application

### Terminal 1: Start Backend

```bash
cd msme-logistics-backend
npm run dev
```

Backend will run on: `http://localhost:3001`

### Terminal 2: Start Frontend

```bash
cd msme-logistics-backend/frontend
npm run dev
```

Frontend will run on: `http://localhost:5173`

## Test the Application

1. Open browser: `http://localhost:5173`
2. You'll see the login page with test credentials displayed

### Test Credentials

- **Buyer**: `buyer@test.com` / `Test123!@#`
- **Seller**: `seller@test.com` / `Test123!@#`
- **Driver**: `driver@test.com` / `Test123!@#`

## Complete Test Flow

### 1. Seller Creates Products

1. Login as seller (`seller@test.com`)
2. Click "Add Product"
3. Fill in:
   - Name: "Test Product"
   - Description: "This is a test product description"
   - Price: 99.99
4. Click "Create Product"
5. Product appears in the list

### 2. Buyer Places Order

1. Logout and login as buyer (`buyer@test.com`)
2. See products from mapped sellers
3. Click "Add to Cart" on products
4. Adjust quantities with +/- buttons
5. Click "Place Order"
6. Order appears in "My Orders"

### 3. Seller Confirms Order

1. Logout and login as seller
2. See pending order in "Pending Orders" section
3. Click "Confirm" button
4. Order status changes to CONFIRMED
5. Shipment is created and assigned to driver

### 4. Driver Completes Delivery

1. Logout and login as driver (`driver@test.com`)
2. See assigned shipment
3. Click "Accept Shipment" (CREATED → ACCEPTED)
4. Click "Start Transit" (ACCEPTED → IN_TRANSIT)
5. Click "Mark as Delivered" (IN_TRANSIT → DELIVERED)
6. OTP code is displayed
7. Click "Complete Delivery (Enter OTP)"
8. Enter the OTP shown
9. Click "Confirm"
10. Shipment status updates to COMPLETED

## Features Demonstrated

✅ User authentication with JWT
✅ Role-based dashboards
✅ Product CRUD operations
✅ Order creation and management
✅ Order confirmation/rejection
✅ Shipment tracking
✅ OTP-based delivery completion
✅ Real-time status updates

## Troubleshooting

### Backend not starting
- Check if port 3001 is available
- Verify `.env` file exists with correct Supabase credentials
- Run `npm install` in backend directory

### Frontend not starting
- Check if port 5173 is available
- Run `npm install` in frontend directory
- Clear browser cache

### Login fails
- Verify backend is running
- Check test users exist in database
- Check browser console for errors

### Products not showing
- Verify buyer-seller mapping exists in database
- Check backend logs for errors
- Verify seller has created products

## Next Steps

1. Create more products as seller
2. Test order rejection flow
3. Test multiple orders
4. Test shipment status transitions
5. Register new users with different roles

## Production Deployment

### Backend
```bash
cd msme-logistics-backend
npm run build
npm start
```

### Frontend
```bash
cd msme-logistics-backend/frontend
npm run build
# Serve the dist/ folder with any static file server
```

## Documentation

- Backend API: See `README.md` in backend root
- Frontend: See `frontend/README.md`
- Complete guide: See `FRONTEND_COMPLETE.md`

Enjoy testing the MSME Logistics Platform! 🚀
