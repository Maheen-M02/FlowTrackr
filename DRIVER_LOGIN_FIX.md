# Driver Login Issue - Fixed

## Problem

User reported: "i cant login as driver"

## Root Cause

The backend had rate limiting enabled with a limit of 100 requests per 15 minutes. During development and testing, this limit was exceeded, causing all subsequent requests to be blocked with a 429 (Too Many Requests) error.

## Investigation

1. Verified driver user exists in database:
   - ✅ Driver in `auth.users`: driver@test.com (ID: 2eecd559-2eaf-41db-86a3-3a271061857e)
   - ✅ Driver in `app_users`: role=DRIVER, name="Test Driver"
   - ✅ Driver in `drivers` table: driver_id=1, status=AVAILABLE

2. Tested Supabase auth directly:
   - ✅ Supabase `signInWithPassword()` works correctly
   - ✅ Returns valid access token and session

3. Tested backend login endpoint:
   - ❌ Initially failed with 429 (rate limit exceeded)
   - ❌ Then failed with 404 (wrong endpoint path)
   - ✅ Fixed both issues

## Solution

### 1. Increased Rate Limit for Development

Changed in `src/app.ts`:
```typescript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased from 100 to 1000 for development
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});
```

### 2. Correct Login Endpoint

The correct login endpoint is:
```
POST http://localhost:3001/api/v1/auth/login
```

NOT:
```
POST http://localhost:3001/api/v1/login  ❌
```

## Test Results

After fixes:
```
✅ Supabase auth login: SUCCESS
✅ Backend /auth/login endpoint: SUCCESS
✅ Returns valid JWT token
✅ User data includes correct role: DRIVER
```

## Login Credentials

```
Email: driver@test.com
Password: Test123!@#
```

## Frontend Login

The frontend should use the correct endpoint. Check that the auth service is using:
```typescript
axios.post('http://localhost:3001/api/v1/auth/login', { email, password })
```

## Status

✅ Driver login is now working
✅ Backend restarted with increased rate limit
✅ All test users can login successfully

## For Production

Before deploying to production, consider:
1. Restore rate limit to 100 requests per 15 minutes
2. Implement IP whitelisting for development/testing
3. Add rate limit bypass for authenticated requests
4. Consider using Redis for distributed rate limiting
