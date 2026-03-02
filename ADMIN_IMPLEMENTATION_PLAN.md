# Admin Role Implementation Plan

## Overview
Complete admin superuser role with full platform visibility, impersonation, analytics, and monitoring capabilities.

## Current Status
- ✅ Existing roles: BUYER, SELLER, DRIVER
- ✅ JWT authentication in place
- ✅ Role-based middleware exists
- ⏳ Need to add ADMIN role support

## Implementation Phases

### Phase 1: Foundation (Database & Auth)
**Priority: CRITICAL**

1. **Database Migration**
   - Add ADMIN role to role enum
   - Create audit_logs table
   - Add user status fields (active/suspended)
   - Add last_login timestamp

2. **Create Admin User**
   - Email: admin@test.com
   - Password: Test123!@#
   - Role: ADMIN

3. **Update Auth Middleware**
   - Add admin role check
   - Create requireAdmin middleware
   - Update JWT to include role

### Phase 2: Backend API (Admin Routes)
**Priority: HIGH**

1. **Admin Module Structure**
   ```
   src/modules/admin/
   ├── admin.controller.ts
   ├── admin.service.ts
   ├── admin.repository.ts
   ├── admin.routes.ts
   └── admin.middleware.ts
   ```

2. **Core Endpoints**
   - GET /api/v1/admin/dashboard - Platform metrics
   - GET /api/v1/admin/users - User management
   - POST /api/v1/admin/impersonate/:userId - Impersonation
   - GET /api/v1/admin/analytics - Analytics data
   - GET /api/v1/admin/logs - Audit logs
   - GET /api/v1/admin/shipments - All shipments
   - GET /api/v1/admin/orders - All orders

### Phase 3: Frontend (Admin Dashboard)
**Priority: HIGH**

1. **Admin Layout**
   - Dedicated admin layout component
   - Sidebar navigation
   - Professional enterprise theme

2. **Dashboard Pages**
   - Main dashboard (metrics cards)
   - Analytics page (charts)
   - User management
   - Order monitoring
   - Shipment monitoring
   - Financial dashboard
   - Audit logs
   - System health

### Phase 4: Advanced Features
**Priority: MEDIUM**

1. **Impersonation System**
   - Generate scoped JWT
   - Impersonation banner
   - Exit impersonation
   - Audit logging

2. **Analytics & Charts**
   - Orders per day
   - Revenue trends
   - Driver performance
   - Seller rankings

3. **Alert System**
   - Stuck shipments
   - High cancellation rate
   - Payment failures

## Detailed Requirements

### 1. Database Schema

#### Audit Logs Table
```sql
CREATE TABLE audit_logs (
  log_id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  admin_id UUID REFERENCES auth.users(id),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id INTEGER,
  old_value JSONB,
  new_value JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Update app_users Table
```sql
ALTER TABLE app_users 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS last_login TIMESTAMP,
ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS suspended_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS suspension_reason TEXT;
```

### 2. API Endpoints Specification

#### Dashboard Metrics
```typescript
GET /api/v1/admin/dashboard
Response: {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  totalDrivers: number;
  totalOrders: number;
  activeShipments: number;
  completedShipments: number;
  pendingOrders: number;
  totalRevenue: number;
  totalCOD: number;
}
```

#### User Management
```typescript
GET /api/v1/admin/users?role=BUYER&search=email&page=1&limit=20
Response: {
  users: User[];
  total: number;
  page: number;
  limit: number;
}

POST /api/v1/admin/users/:id/suspend
Body: { reason: string }

POST /api/v1/admin/users/:id/activate

POST /api/v1/admin/users/:id/reset-password
```

#### Impersonation
```typescript
POST /api/v1/admin/impersonate/:userId
Response: {
  token: string; // Scoped JWT
  user: User;
  expiresAt: string;
}

POST /api/v1/admin/exit-impersonation
```

#### Analytics
```typescript
GET /api/v1/admin/analytics/orders?startDate=&endDate=
GET /api/v1/admin/analytics/revenue?startDate=&endDate=
GET /api/v1/admin/analytics/drivers/performance
GET /api/v1/admin/analytics/sellers/ranking
```

### 3. Frontend Components

#### Admin Dashboard Layout
```typescript
<AdminLayout>
  <Sidebar>
    - Dashboard
    - Analytics
    - Users
    - Orders
    - Shipments
    - Drivers
    - Sellers
    - Buyers
    - Financials
    - Logs
    - Settings
  </Sidebar>
  <MainContent>
    {children}
  </MainContent>
</AdminLayout>
```

#### Impersonation Banner
```typescript
{isImpersonating && (
  <ImpersonationBanner>
    You are impersonating: {impersonatedUser.email}
    <ExitButton onClick={exitImpersonation} />
  </ImpersonationBanner>
)}
```

### 4. Security Requirements

1. **Role Verification**
   - Check admin role on every request
   - JWT must include role claim
   - Middleware: `requireAdmin`

2. **Impersonation Security**
   - Only admins can impersonate
   - Generate scoped token with expiry
   - Log all impersonation events
   - Auto-expire on logout

3. **Audit Logging**
   - Log all admin actions
   - Log user modifications
   - Log impersonation events
   - Log order/shipment overrides

4. **Rate Limiting**
   - Admin APIs: 100 req/min
   - Impersonation: 10 req/min
   - Analytics: 50 req/min

### 5. Implementation Checklist

#### Database
- [ ] Create migration 012_add_admin_role
- [ ] Create audit_logs table
- [ ] Update app_users with status fields
- [ ] Create admin user
- [ ] Add indexes for performance

#### Backend
- [ ] Create admin module structure
- [ ] Implement admin controller
- [ ] Implement admin service
- [ ] Implement admin repository
- [ ] Create admin routes
- [ ] Add requireAdmin middleware
- [ ] Update JWT to include role
- [ ] Implement impersonation logic
- [ ] Add audit logging
- [ ] Add analytics queries

#### Frontend
- [ ] Create AdminDashboard page
- [ ] Create AdminLayout component
- [ ] Create UserManagement page
- [ ] Create Analytics page
- [ ] Create OrderMonitoring page
- [ ] Create ShipmentMonitoring page
- [ ] Create FinancialDashboard page
- [ ] Create AuditLogs page
- [ ] Create ImpersonationBanner component
- [ ] Add admin routes to App.tsx
- [ ] Create admin service

#### Testing
- [ ] Test admin login
- [ ] Test dashboard metrics
- [ ] Test user management
- [ ] Test impersonation flow
- [ ] Test analytics queries
- [ ] Test audit logging
- [ ] Test role-based access
- [ ] Test security restrictions

## File Structure

```
msme-logistics-backend/
├── migrations/
│   └── 012_add_admin_role.sql
├── src/
│   ├── modules/
│   │   └── admin/
│   │       ├── admin.controller.ts
│   │       ├── admin.service.ts
│   │       ├── admin.repository.ts
│   │       ├── admin.routes.ts
│   │       └── admin.middleware.ts
│   └── middleware/
│       └── requireAdmin.middleware.ts
└── frontend/
    └── src/
        ├── pages/
        │   ├── AdminDashboard.tsx
        │   ├── UserManagement.tsx
        │   ├── Analytics.tsx
        │   ├── OrderMonitoring.tsx
        │   ├── ShipmentMonitoring.tsx
        │   ├── FinancialDashboard.tsx
        │   └── AuditLogs.tsx
        ├── components/
        │   ├── AdminLayout.tsx
        │   ├── ImpersonationBanner.tsx
        │   └── admin/
        │       ├── MetricsCard.tsx
        │       ├── UserTable.tsx
        │       ├── OrderTable.tsx
        │       └── ShipmentTable.tsx
        └── services/
            └── admin.service.ts
```

## Next Steps

1. **Immediate**: Create database migration
2. **Then**: Implement backend admin module
3. **Then**: Create frontend admin dashboard
4. **Finally**: Test and refine

## Notes

- Do NOT modify existing buyer/seller/driver logic
- Extend system, don't replace
- Maintain backward compatibility
- Focus on security and audit trails
- Production-ready code quality

## Estimated Timeline

- Phase 1 (Foundation): 2-3 hours
- Phase 2 (Backend API): 4-5 hours
- Phase 3 (Frontend): 5-6 hours
- Phase 4 (Advanced): 3-4 hours
- Testing & Refinement: 2-3 hours

**Total**: 16-21 hours of development

## Dependencies

- Existing auth system
- Supabase database
- React frontend
- Express backend
- JWT authentication

## Risk Mitigation

1. **Breaking Changes**: Use feature flags
2. **Security**: Comprehensive audit logging
3. **Performance**: Add database indexes
4. **Testing**: Create admin test suite
5. **Rollback**: Keep migrations reversible

---

**Status**: Ready to implement once Supabase connection is restored

**Priority**: HIGH - Critical for platform management

**Complexity**: HIGH - Multiple interconnected systems
