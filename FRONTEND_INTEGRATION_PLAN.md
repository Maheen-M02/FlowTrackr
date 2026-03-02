# Frontend Integration Plan

## Overview

This document outlines the plan to create a frontend application for the msme-logistics-backend API.

## Backend APIs Available

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `GET /api/v1/auth/profile` - Get user profile

### Products (NEW)
- `GET /api/v1/products` - List products (role-based)
- `GET /api/v1/products/:id` - Get product details
- `POST /api/v1/products` - Create product (SELLER only)
- `PATCH /api/v1/products/:id` - Update product (SELLER only)
- `DELETE /api/v1/products/:id` - Delete product (SELLER only)

### Orders
- `POST /api/v1/orders` - Create order (BUYER only)
- `POST /api/v1/orders/:id/confirm` - Confirm order (SELLER only)
- `POST /api/v1/orders/:id/reject` - Reject order (SELLER only)
- `GET /api/v1/orders/:id` - Get order details
- `GET /api/v1/orders` - Get my orders

### Shipments
- `PATCH /api/v1/shipments/:id/status` - Update shipment status (DRIVER only)
- `GET /api/v1/shipments/:id` - Get shipment details
- `GET /api/v1/shipments` - Get my shipments (DRIVER only)

## Frontend Options

### Option 1: Create New React Frontend (Recommended)

**Tech Stack:**
- React 18 with TypeScript
- Vite for build tooling
- TailwindCSS for styling
- React Router for navigation
- Axios for API calls
- Zustand or Context API for state management

**Pages Needed:**
1. Login/Register
2. Buyer Dashboard
   - Browse products
   - Create orders
   - View order history
3. Seller Dashboard
   - Manage products (CRUD)
   - View pending orders
   - Confirm/reject orders
4. Driver Dashboard
   - View assigned shipments
   - Update shipment status
   - Enter OTP for completion

**Estimated Time:** 4-6 hours for MVP

### Option 2: Integrate with Existing Frontend

**Challenges:**
- Existing frontend uses different API structure
- Would require significant refactoring
- Two different backends (msme-smart-logistics vs msme-logistics-backend)

**Not Recommended** unless you want to merge the backends first.

## Recommended Approach: Quick MVP Frontend

Create a minimal but functional frontend with these priorities:

### Phase 1: Core Features (2-3 hours)
1. ✅ Login/Register pages
2. ✅ Product listing page
3. ✅ Product management (CRUD) for sellers
4. ✅ Basic styling with TailwindCSS

### Phase 2: Order Management (1-2 hours)
1. ✅ Order creation for buyers
2. ✅ Order confirmation/rejection for sellers
3. ✅ Order history view

### Phase 3: Shipment Tracking (1-2 hours)
1. ✅ Shipment status updates for drivers
2. ✅ OTP entry for delivery completion
3. ✅ Shipment history

## Quick Start Commands

```bash
# Create new React + TypeScript + Vite project
cd msme-logistics-backend
npm create vite@latest frontend -- --template react-ts

# Install dependencies
cd frontend
npm install
npm install axios react-router-dom
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Start development
npm run dev
```

## API Integration

### Create API Service

```typescript
// src/services/api.ts
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### Example: Products Service

```typescript
// src/services/products.service.ts
import api from './api';

export const productsService = {
  getAll: () => api.get('/products'),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.patch(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
};
```

## Next Steps

**Choose your path:**

1. **Quick MVP** - I can scaffold a minimal React frontend with core features (2-3 hours)
2. **Full Featured** - Complete frontend with all features (4-6 hours)
3. **Integration Guide** - Just provide integration documentation for your own frontend

**What would you like to do?**
