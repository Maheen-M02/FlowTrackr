# Quick Start Guide

Your backend is configured and ready to run! Follow these steps:

## ✅ Step 1: Install Dependencies

```bash
cd msme-logistics-backend
npm install
```

## ⚠️ Step 2: Set Up Database (CRITICAL!)

**You MUST do this before starting the server!**

### Option A: Using Supabase Dashboard (Recommended)

1. Go to https://supabase.com/dashboard/project/jpzxlfpovkscgfhjalkx
2. Click "SQL Editor" in the left sidebar
3. Click "New Query"
4. Copy the entire contents of `migrations/001_inventory_rpc_functions.sql`
5. Paste into the SQL Editor
6. Click "Run" (or press Ctrl+Enter)
7. You should see "Success. No rows returned"

### Option B: Using Supabase CLI

```bash
# If you have Supabase CLI installed
supabase db push
```

### Verify Installation

Run this query in SQL Editor to verify the functions were created:

```sql
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
  AND routine_name IN ('reserve_inventory', 'release_inventory', 'deduct_inventory');
```

You should see all 3 functions listed.

## 🚀 Step 3: Start the Server

```bash
npm run dev
```

You should see:
```
Server started successfully on port 3001
```

## ✅ Step 4: Test the Server

Open a new terminal and run:

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-15T10:30:00.000Z",
    "uptime": 5.123,
    "environment": "development"
  }
}
```

## 🎯 What's Next?

### Test the API Endpoints

The following endpoints are available:

**Orders:**
- `POST /api/v1/orders` - Create order (requires BUYER auth)
- `POST /api/v1/orders/:id/confirm` - Confirm order (requires SELLER auth)
- `POST /api/v1/orders/:id/reject` - Reject order (requires SELLER auth)
- `GET /api/v1/orders/:id` - Get order details
- `GET /api/v1/orders` - Get my orders

**Shipments:**
- `PATCH /api/v1/shipments/:id/status` - Update status (requires DRIVER auth)
- `GET /api/v1/shipments/:id` - Get shipment details
- `GET /api/v1/shipments` - Get my shipments

### Authentication

All endpoints (except `/health`) require a JWT token:

```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     http://localhost:3001/api/v1/orders
```

To get a JWT token, you need to:
1. Create users in Supabase Auth
2. Authenticate via Supabase
3. Use the returned JWT token

## 📚 Additional Resources

- **Full Documentation**: See `README.md`
- **Database Setup**: See `DATABASE_SETUP.md`
- **API Details**: See `COMPLETION_SUMMARY.md`
- **Architecture**: See `PROGRESS_SUMMARY.md`

## 🐛 Troubleshooting

### Error: "function reserve_inventory does not exist"

**Solution**: You didn't run Step 2. Go back and run the database migration.

### Error: "Port 3001 is already in use"

**Solution**: Either:
- Kill the process using port 3001
- Change `PORT=3002` in `.env`

### Error: "Database connection failed"

**Solution**: Your Supabase credentials are correct in `.env`, so this shouldn't happen. If it does:
- Check your internet connection
- Verify your Supabase project is active at https://supabase.com/dashboard

### Server starts but API returns errors

**Solution**: Check the logs in the terminal. The structured JSON logs will show you exactly what's wrong.

## 🎉 Success!

If you see the health check response, your backend is running successfully!

You can now:
1. Integrate with your frontend
2. Test the API endpoints
3. Create test data
4. Deploy to production

## 📞 Need Help?

- Check `README.md` for detailed documentation
- Review `COMPLETION_SUMMARY.md` for implementation details
- Look at test files for usage examples
