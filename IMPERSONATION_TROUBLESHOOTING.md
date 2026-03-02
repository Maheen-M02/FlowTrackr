# Impersonation Troubleshooting Guide

## Current Status

✅ **Backend**: Fully working
- Impersonation token generation: Working
- Token validation in auth middleware: Working  
- All API endpoints accepting impersonation tokens: Working

✅ **Test Results**:
```
Products API: 12 products ✅
Orders API: 33 orders ✅
Notifications API: 0 notifications ✅
```

## Issue: Empty Dashboard During Impersonation

If you're seeing an empty dashboard when impersonating a user, try these steps:

### 1. Hard Refresh the Browser
The browser might be caching old data or API responses.

**Solution**:
- Press `Ctrl + Shift + R` (Windows/Linux) or `Cmd + Shift + R` (Mac)
- Or open DevTools (F12) → Network tab → Check "Disable cache"
- Then refresh the page

### 2. Clear Browser Storage
Old tokens or cached data might be interfering.

**Solution**:
1. Open DevTools (F12)
2. Go to Application tab → Storage
3. Click "Clear site data"
4. Refresh the page
5. Login as admin again
6. Try impersonation again

### 3. Check Browser Console
Look for any JavaScript errors or failed API calls.

**Solution**:
1. Open DevTools (F12)
2. Go to Console tab
3. Look for red error messages
4. Check Network tab for failed requests (red status codes)
5. Share any errors you see

### 4. Verify Token is Being Used
Check if the impersonation token is being sent in requests.

**Solution**:
1. Open DevTools (F12)
2. Go to Network tab
3. Impersonate a user
4. Look at the API requests (products, orders, etc.)
5. Click on a request → Headers tab
6. Check the `Authorization` header
7. It should contain the impersonation token (starts with `eyJhbGciOiJIUzI1NiIs...`)

### 5. Check LocalStorage
Verify the tokens are stored correctly.

**Solution**:
1. Open DevTools (F12)
2. Go to Application tab → Local Storage → http://localhost:5173
3. Check for these keys:
   - `token`: Should be the impersonation token
   - `impersonation_token`: Should be the same as token
   - `original_token`: Should be the admin's original token
   - `impersonation_user`: Should contain the impersonated user's info

### 6. Test API Directly
Verify the backend is returning data.

**In the backend directory, run**:
```bash
node test-buyer-api.js
```

Expected output:
```
✅ Products API works: 12 products
✅ Orders API works: 33 orders
✅ Notifications API works: 0 notifications
```

If this works but the frontend doesn't, it's a frontend issue.

### 7. Check Backend Logs
Look for any errors in the backend console.

**Solution**:
- Check the terminal where the backend is running
- Look for any error messages or failed requests
- Pay attention to authentication errors

### 8. Restart Everything
Sometimes a clean restart helps.

**Solution**:
```bash
# Stop backend (Ctrl+C)
# Stop frontend (Ctrl+C)

# Restart backend
cd msme-logistics-backend
npm start

# Restart frontend (in new terminal)
cd msme-logistics-backend/frontend
npm run dev
```

### 9. Check User Data
The impersonated user might actually have no data.

**Solution**:
Run this test to check:
```bash
node test-buyer-api.js
```

Look at the output:
- If "0 products" → The buyer has no mapped sellers with products
- If "0 orders" → The buyer has never placed an order
- This is normal for a new/test user

### 10. Try Different User
Test with a different user to isolate the issue.

**Solution**:
1. Login as admin
2. Go to Users page
3. Try impersonating a different buyer or seller
4. See if the same issue occurs

## Common Issues & Solutions

### Issue: "Authentication failed" errors
**Cause**: Impersonation token not being sent or invalid
**Solution**: 
- Clear browser storage
- Login as admin again
- Try impersonation again

### Issue: Dashboard loads but shows "No products"
**Cause**: The buyer has no mapped sellers or sellers have no products
**Solution**: 
- This is normal for test users
- Login as a seller and add products
- Or use a different buyer who has mapped sellers

### Issue: "Failed to fetch" errors
**Cause**: Backend not running or CORS issues
**Solution**:
- Check backend is running on port 3001
- Check frontend is running on port 5173
- Restart both if needed

### Issue: Impersonation banner not showing
**Cause**: Frontend not detecting impersonation state
**Solution**:
- Check localStorage has `impersonation_user` key
- Hard refresh the browser
- Clear cache and try again

## Debug Checklist

Run through this checklist:

- [ ] Backend is running on port 3001
- [ ] Frontend is running on port 5173
- [ ] Can login as admin successfully
- [ ] Can see users list in admin panel
- [ ] Impersonate button appears for non-admin users
- [ ] Clicking impersonate shows confirmation dialog
- [ ] After confirming, page redirects to user dashboard
- [ ] Purple impersonation banner appears at top
- [ ] Browser console shows no errors
- [ ] Network tab shows API requests with 200 status
- [ ] LocalStorage contains impersonation tokens
- [ ] test-buyer-api.js shows data is available

## Still Having Issues?

If you've tried all the above and still see an empty dashboard:

1. **Take a screenshot** of:
   - The empty dashboard
   - Browser console (F12 → Console tab)
   - Network tab showing failed requests
   - LocalStorage contents

2. **Check these specific things**:
   - What user are you impersonating? (Buyer/Seller/Driver)
   - Does the impersonation banner show at the top?
   - Are there any red errors in the console?
   - Are there any failed API requests (red in Network tab)?
   - What does `localStorage.getItem('token')` return in the console?

3. **Try this test**:
   ```javascript
   // In browser console (F12)
   fetch('http://localhost:3001/api/v1/products', {
     headers: {
       'Authorization': 'Bearer ' + localStorage.getItem('token')
     }
   }).then(r => r.json()).then(console.log)
   ```
   
   This should return products. If it doesn't, there's an issue with the token.

## Expected Behavior

When impersonation is working correctly:

1. Click "Impersonate" on a user
2. Confirmation dialog appears
3. Page redirects to user's dashboard
4. Purple banner appears at top: "Impersonating: [User Name] ([Role])"
5. Dashboard loads with user's data:
   - Buyer: Products and orders
   - Seller: Orders to confirm
   - Driver: Shipments to deliver
6. All API calls work as the impersonated user
7. Click "Exit Impersonation" returns to admin panel

## Success Indicators

You'll know it's working when:
- ✅ Purple impersonation banner is visible
- ✅ Dashboard shows data (products, orders, etc.)
- ✅ No errors in browser console
- ✅ All API requests return 200 status
- ✅ Can interact with the dashboard as the user
- ✅ "Exit Impersonation" button works
