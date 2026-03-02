# Quick Reference - MSME Logistics Backend

## 🚀 Quick Start

```bash
# 1. Start the backend
npm run dev

# 2. Create test users (automated)
node create-users-automated.js

# 3. Test everything
node test-backend.js
```

## 👥 Test User Credentials

After running `create-users-automated.js`:

| Role   | Email              | Password    |
|--------|-------------------|-------------|
| Buyer  | buyer@test.com    | Test123!@#  |
| Seller | seller@test.com   | Test123!@#  |
| Driver | driver@test.com   | Test123!@#  |

## 🔗 API Endpoints

### Health Check
```bash
curl http://localhost:3001/health
```

### Authentication
```bash
# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"buyer@test.com","password":"Test123!@#"}'
```

### Orders (Buyer)
```bash
# Create order
curl -X POST http://localhost:3001/api/v1/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sellerId": "SELLER_UUID",
    "items": [
      {
        "productId": "PRODUCT_UUID",
        "quantity": 5,
        "price": 100.00
      }
    ],
    "deliveryAddress": "123 Delivery St"
  }'

# Get my orders
curl http://localhost:3001/api/v1/orders \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get order details
curl http://localhost:3001/api/v1/orders/ORDER_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Orders (Seller)
```bash
# Confirm order
curl -X POST http://localhost:3001/api/v1/orders/ORDER_ID/confirm \
  -H "Authorization: Bearer YOUR_TOKEN"

# Reject order
curl -X POST http://localhost:3001/api/v1/orders/ORDER_ID/reject \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Out of stock"}'
```

### Shipments (Driver)
```bash
# Get my shipments
curl http://localhost:3001/api/v1/shipments \
  -H "Authorization: Bearer YOUR_TOKEN"

# Update shipment status
curl -X PATCH http://localhost:3001/api/v1/shipments/SHIPMENT_ID/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_TRANSIT"}'

# Get shipment details
curl http://localhost:3001/api/v1/shipments/SHIPMENT_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📊 Database Queries

### Check Users
```sql
-- View all authenticated users
SELECT id, email, created_at FROM auth.users;

-- View app users with roles
SELECT * FROM app_users;

-- View buyers
SELECT * FROM buyers;

-- View sellers
SELECT * FROM sellers;

-- View drivers
SELECT * FROM drivers;
```

### Check Products & Inventory
```sql
-- View products
SELECT * FROM products;

-- View inventory
SELECT 
  i.*,
  p.name as product_name,
  p.price
FROM inventory i
JOIN products p ON i.product_id = p.product_id;
```

### Check Orders & Shipments
```sql
-- View orders
SELECT * FROM orders ORDER BY created_at DESC;

-- View order items
SELECT 
  oi.*,
  p.name as product_name
FROM order_items oi
JOIN products p ON oi.product_id = p.product_id;

-- View shipments
SELECT * FROM shipments ORDER BY created_at DESC;
```

## 🔧 Troubleshooting

### Server won't start
```bash
# Check if port 3001 is in use
netstat -ano | findstr :3001

# Kill process if needed
taskkill /PID <PID> /F

# Restart server
npm run dev
```

### Database connection issues
```bash
# Verify environment variables
cat .env

# Test Supabase connection
node -e "console.log(require('dotenv').config()); console.log(process.env.SUPABASE_URL)"
```

### User creation fails
```bash
# Check if users already exist
node -e "
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
supabase.auth.admin.listUsers().then(({data}) => console.log(data.users.map(u => u.email)));
"
```

## 📁 Important Files

| File | Purpose |
|------|---------|
| `.env` | Environment configuration |
| `src/server.ts` | Server entry point |
| `src/app.ts` | Express app setup |
| `create-users-automated.js` | Automated user creation |
| `test-backend.js` | Backend testing script |
| `BACKEND_READY.md` | Complete documentation |
| `CREATE_TEST_USERS_GUIDE.md` | Manual user creation guide |

## 🎯 Common Workflows

### Testing Order Flow
1. Login as buyer → Get token
2. Create order → Get order ID
3. Login as seller → Get token
4. Confirm order → Creates shipment
5. Login as driver → Get token
6. Update shipment status → Track delivery

### Adding New Products
1. Login as seller
2. Use Supabase dashboard or SQL:
```sql
INSERT INTO products (seller_id, name, description, price)
VALUES ('SELLER_UUID', 'New Product', 'Description', 150.00)
RETURNING product_id;

INSERT INTO inventory (product_id, available_quantity, reserved_quantity)
VALUES ('PRODUCT_UUID', 50, 0);
```

## 🔐 Security Notes

- Service role key has full database access (use carefully)
- Anon key for client-side applications
- JWT tokens expire (check expiry in token payload)
- Row Level Security (RLS) should be enabled in production

## 📚 Additional Resources

- [Supabase Dashboard](https://jpzxlfpovkscgfhjalkx.supabase.co)
- [API Documentation](./BACKEND_READY.md)
- [Database Setup](./DATABASE_SETUP.md)
- [Deployment Checklist](./DEPLOYMENT_CHECKLIST.md)
