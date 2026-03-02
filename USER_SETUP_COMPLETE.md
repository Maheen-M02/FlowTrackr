# User Setup - Ready to Go! 🎉

## What Just Happened

The backend is running and ready, but you need to create test users to interact with the API. I've created everything you need to get started quickly.

## ⚡ Fastest Way (Recommended)

Run this single command to create all test users automatically:

```bash
node create-users-automated.js
```

This will:
- ✅ Create 3 users in Supabase Auth (buyer, seller, driver)
- ✅ Link them to your app_users table with roles
- ✅ Create buyer, seller, and driver records
- ✅ Set up a buyer-seller relationship
- ✅ Create a sample product with inventory
- ✅ Verify everything is working

**Test credentials created:**
- Buyer: `buyer@test.com` / `Test123!@#`
- Seller: `seller@test.com` / `Test123!@#`
- Driver: `driver@test.com` / `Test123!@#`

## 🧪 Test Everything

After creating users, run:

```bash
node test-backend.js
```

This will test:
- Health endpoint
- Authentication for all 3 users
- Token generation

## 📖 Manual Setup (Alternative)

If you prefer to create users manually through Supabase Dashboard:

1. Read: `CREATE_TEST_USERS_GUIDE.md`
2. Follow the step-by-step instructions
3. Use the SQL in `create-test-users.sql`

## 🚀 Next Steps

Once users are created, you can:

1. **Test the API endpoints** - See `QUICK_REFERENCE.md` for examples
2. **Create orders** - Login as buyer, create an order
3. **Manage orders** - Login as seller, confirm/reject orders
4. **Track shipments** - Login as driver, update shipment status

## 📚 Documentation

| File | What's Inside |
|------|---------------|
| `QUICK_REFERENCE.md` | API endpoints, curl examples, common workflows |
| `CREATE_TEST_USERS_GUIDE.md` | Manual user creation (step-by-step) |
| `BACKEND_READY.md` | Complete backend documentation |
| `create-users-automated.js` | Automated user creation script |
| `test-backend.js` | Backend testing script |

## 🔍 Quick Health Check

```bash
# Is the server running?
curl http://localhost:3001/health

# Expected response:
# {"success":true,"data":{"status":"healthy",...}}
```

## ❓ Troubleshooting

**"User already exists" error:**
- Users might already be in Supabase Auth
- Check: Go to Supabase Dashboard → Authentication → Users
- Delete existing test users if needed

**"Cannot connect to database":**
- Check `.env` file has correct Supabase credentials
- Verify: `cat .env | findstr SUPABASE_URL`

**"Column email does not exist":**
- This is expected! Don't try to insert email into app_users
- Use the automated script or follow the guide exactly

## 🎯 Your Current Status

✅ Backend running on port 3001  
✅ Database connected (Supabase)  
✅ All tables exist  
✅ Migration completed  
⏳ **Next: Create test users** ← You are here  

## 💡 Pro Tips

1. Use the automated script - it's faster and error-free
2. Keep the test credentials handy for API testing
3. Check `QUICK_REFERENCE.md` for common API calls
4. Use Supabase Dashboard to inspect data visually

## 🆘 Need Help?

If something goes wrong:

1. Check the error message carefully
2. Look in the relevant documentation file
3. Verify your `.env` configuration
4. Check Supabase Dashboard for user/data status

---

**Ready to create users?** Run: `node create-users-automated.js`
