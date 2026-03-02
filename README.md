# MSME Smart Logistics Platform - Backend

Production-grade RESTful API for the MSME Smart Logistics Platform, built with Node.js, TypeScript, Express, and Supabase following Clean Architecture principles.

> **🆕 New Features Added**: User registration API and complete Products CRUD module with role-based access control. See `ENHANCEMENTS_SUMMARY.md` for details.

## Features

- ✅ **Clean Architecture** - Strict layer separation (routes → controllers → services → repositories)
- ✅ **Type Safety** - Comprehensive TypeScript types and interfaces
- ✅ **Security** - JWT authentication, role-based authorization, input validation
- ✅ **Atomic Operations** - Database transactions and RPC functions for data integrity
- ✅ **State Machines** - Enforced status transitions for orders and shipments
- ✅ **Production Ready** - Error handling, logging, rate limiting, compression, CORS
- ✅ **Testing** - Unit tests with Jest (175+ tests)

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.3+
- **Framework**: Express 4.18+
- **Database**: Supabase (PostgreSQL + Auth)
- **Validation**: Zod 3.22+
- **Logging**: Winston 3.11+
- **Testing**: Jest 29.7+

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- Supabase account and project
- PostgreSQL database (via Supabase)

## Quick Start

> **🚀 Fast Track**: Backend is ready! Just create test users and start testing.  
> See `USER_SETUP_COMPLETE.md` for the fastest way to get started.

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-characters

# CORS Configuration (comma-separated origins)
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Request Timeout
REQUEST_TIMEOUT_MS=30000

# Logging
LOG_LEVEL=info
```

### 3. Set Up Database

**IMPORTANT**: Before running the application, you must install the RPC functions in Supabase.

1. Open Supabase Dashboard → SQL Editor
2. Copy the contents of `migrations/001_inventory_rpc_functions.sql`
3. Paste and run in the SQL Editor

See `DATABASE_SETUP.md` for detailed instructions.

### 4. Run Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3001`

### 5. Verify Installation

Check the health endpoint:

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "uptime": 123.456,
    "environment": "development"
  }
}
```

### 6. Create Test Users

Run the automated user creation script:

```bash
node create-users-automated.js
```

This creates 3 test users (buyer, seller, driver) with sample data.

**Test credentials:**
- Buyer: `buyer@test.com` / `Test123!@#`
- Seller: `seller@test.com` / `Test123!@#`
- Driver: `driver@test.com` / `Test123!@#`

See `USER_SETUP_COMPLETE.md` for details.

### 7. Test the API

```bash
node test-backend.js
```

See `QUICK_REFERENCE.md` for API examples and common workflows.

## Available Scripts

```bash
# Development
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm run start        # Start production server

# Testing
npm test             # Run all tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage report

# Code Quality
npm run lint         # Check code style
npm run lint:fix     # Fix code style issues
npm run format       # Format code with Prettier
npm run typecheck    # Check TypeScript types
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration (NEW)
- `GET /api/v1/auth/profile` - Get user profile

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

### Products (NEW)
- `GET /api/v1/products` - List products (role-based visibility)
- `GET /api/v1/products/:id` - Get product details
- `POST /api/v1/products` - Create product (SELLER only)
- `PATCH /api/v1/products/:id` - Update product (SELLER only)
- `DELETE /api/v1/products/:id` - Delete product (SELLER only)

### Health Check
- `GET /health` - Server health status

## Architecture

```
src/
├── modules/           # Feature modules
│   ├── orders/       # Order management
│   ├── shipments/    # Shipment tracking
│   ├── inventory/    # Inventory management
│   ├── payments/     # Payment processing
│   ├── otp/          # OTP verification
│   └── drivers/      # Driver management
├── middleware/        # Express middleware
├── config/            # Configuration
├── utils/             # Utilities
├── types/             # TypeScript types
├── validators/        # Zod schemas
├── repositories/      # Base repository
├── app.ts             # Express app setup
└── server.ts          # Server startup
```

## Business Flows

### 1. Order Creation Flow
1. Buyer creates order with items
2. System validates buyer-seller mapping
3. System checks inventory availability
4. System reserves inventory (atomic RPC)
5. Order created with status PENDING

### 2. Order Confirmation Flow
1. Seller confirms order
2. System creates shipment
3. System assigns driver
4. Driver status updated to BUSY
5. Order status updated to CONFIRMED

### 3. Order Rejection Flow
1. Seller rejects order
2. System releases reserved inventory (atomic RPC)
3. Order status updated to REJECTED

### 4. Shipment Delivery Flow
1. Driver updates status: CREATED → ACCEPTED → IN_TRANSIT → DELIVERED
2. System generates OTP when status reaches DELIVERED
3. Driver provides OTP to complete delivery
4. System verifies OTP
5. System deducts inventory (atomic RPC)
6. System updates driver status to AVAILABLE
7. System creates payment record
8. Order status updated to COMPLETED

## State Machines

### Order Status Transitions
```
PENDING → CONFIRMED → COMPLETED
PENDING → REJECTED
```

### Shipment Status Transitions
```
CREATED → ACCEPTED → IN_TRANSIT → DELIVERED → COMPLETED
```

## Error Handling

All errors follow a standard format:

```json
{
  "success": false,
  "error": "Error message"
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/expired token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## Testing

Run the test suite:

```bash
npm test
```

Current test coverage:
- Infrastructure: 175+ unit tests
- Repositories: Comprehensive CRUD tests
- Services: Business logic tests
- Middleware: Authentication, validation, error handling tests

## Security

- **Authentication**: JWT tokens verified via Supabase Auth
- **Authorization**: Role-based access control (BUYER, SELLER, DRIVER, ADMIN)
- **Input Validation**: Zod schemas for all API inputs
- **SQL Injection Prevention**: Parameterized queries
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configurable allowed origins

## Logging

Structured JSON logging with Winston:

```json
{
  "level": "info",
  "message": "Order created successfully",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "orderId": "uuid",
  "buyerId": "uuid"
}
```

Log levels: `debug`, `info`, `warn`, `error`

## Production Deployment

### Build for Production

```bash
npm run build
```

### Environment Variables

Ensure all required environment variables are set in production:
- Use strong JWT secrets (min 32 characters)
- Set `NODE_ENV=production`
- Configure appropriate CORS origins
- Adjust rate limits as needed
- Set log level to `info` or `warn`

### Database Setup

1. Run migrations in Supabase SQL Editor
2. Verify RPC functions are installed
3. Set up proper database indexes
4. Configure connection pooling

### Monitoring

- Health check endpoint: `GET /health`
- Structured logs for monitoring tools
- Error tracking with stack traces
- Request/response logging

## Troubleshooting

### "function reserve_inventory does not exist"
**Solution**: Run the database migration in Supabase SQL Editor. See `DATABASE_SETUP.md`.

### "Insufficient inventory"
**Solution**: This is expected behavior. Check your inventory table has sufficient `available_qty`.

### "Database connection failed"
**Solution**: Verify your `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env`.

### Port already in use
**Solution**: Change the `PORT` in `.env` or kill the process using the port.

## Contributing

1. Follow TypeScript strict mode
2. Write unit tests for new features
3. Follow Clean Architecture principles
4. Use conventional commits
5. Run linter and formatter before committing

## License

MIT

## Support

For issues and questions, please open an issue on the repository.
