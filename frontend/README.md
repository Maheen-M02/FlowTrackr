# MSME Logistics Frontend

React + TypeScript + Vite frontend for the MSME Logistics Backend.

## Features

- Role-based dashboards (Buyer, Seller, Driver)
- JWT authentication with auto-redirect
- Product management (CRUD for sellers)
- Order creation and management
- Shipment tracking and status updates
- Responsive design with TailwindCSS

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 3. Backend Requirement

Make sure the backend is running on `http://localhost:3001`

```bash
cd ../
npm run dev
```

## Test Credentials

- Buyer: `buyer@test.com` / `Test123!@#`
- Seller: `seller@test.com` / `Test123!@#`
- Driver: `driver@test.com` / `Test123!@#`

## User Flows

### Buyer Flow
1. Login as buyer
2. Browse available products
3. Add products to cart
4. Place order
5. View order history

### Seller Flow
1. Login as seller
2. Create/edit/delete products
3. View pending orders
4. Confirm or reject orders
5. View all orders

### Driver Flow
1. Login as driver
2. View assigned shipments
3. Accept shipment
4. Update status: ACCEPTED → IN_TRANSIT → DELIVERED
5. Enter OTP to complete delivery

## Project Structure

```
src/
├── components/
│   └── ProtectedRoute.tsx    # Route guard for authentication
├── context/
│   └── AuthContext.tsx        # Authentication state management
├── pages/
│   ├── Login.tsx              # Login page
│   ├── Register.tsx           # Registration page
│   ├── BuyerDashboard.tsx     # Buyer dashboard
│   ├── SellerDashboard.tsx    # Seller dashboard
│   └── DriverDashboard.tsx    # Driver dashboard
├── services/
│   ├── api.ts                 # Axios instance with interceptors
│   ├── auth.service.ts        # Authentication API calls
│   ├── products.service.ts    # Products API calls
│   ├── orders.service.ts      # Orders API calls
│   └── shipments.service.ts   # Shipments API calls
├── App.tsx                    # Main app with routing
└── main.tsx                   # Entry point
```

## API Integration

All API calls go through the axios instance in `src/services/api.ts` which:
- Adds JWT token to all requests
- Handles 401 errors with auto-redirect to login
- Base URL: `http://localhost:3001/api/v1`

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Technologies

- React 19
- TypeScript 5.9
- Vite 7.3
- React Router 7
- Axios 1.7
- TailwindCSS 3.4

## Notes

- The frontend uses localStorage for token persistence
- Auto-redirect to login on 401 errors
- Role-based routing automatically shows the correct dashboard
- All forms have basic validation
- Error messages are displayed inline
