# Admin Impersonation Feature - Complete ✅

## Overview
Admin users can now impersonate other users (Buyers, Sellers, Drivers) to troubleshoot issues, test functionality, or provide support without needing their credentials.

## Features Implemented

### Backend (Already Existed)
✅ **Impersonation API Endpoints**
- `POST /api/v1/admin/impersonate/:userId` - Generate impersonation token
- `POST /api/v1/admin/exit-impersonation` - Log exit event

✅ **Security Features**
- Admins cannot impersonate other admins
- Admins cannot impersonate themselves
- Scoped JWT token with 1-hour expiration
- Token includes `isImpersonation: true` flag
- Token includes `impersonatedBy` field with admin ID

✅ **Audit Logging**
- All impersonation events logged in `audit_logs` table
- Logs include: admin ID, user ID, timestamp, metadata
- Actions: `IMPERSONATION_START`, `IMPERSONATION_END`

### Frontend (Newly Added)

✅ **Impersonate Button in AdminUsers Page**
- Located in the Actions column
- Only shown for non-admin users
- Confirmation dialog before impersonation
- Automatic redirect to user's dashboard

✅ **Impersonation Banner Component**
- Purple banner at top of all pages
- Shows impersonated user's name and role
- "Exit Impersonation" button
- Automatically detects impersonation state

✅ **Token Management**
- Stores original admin token
- Replaces current token with impersonation token
- Restores original token on exit
- Clears impersonation data on exit

## How It Works

### Impersonation Flow

1. **Admin clicks "Impersonate" button**
   - Confirmation dialog appears
   - User confirms impersonation

2. **Backend generates scoped token**
   - Creates JWT with user's ID and role
   - Adds `isImpersonation: true` flag
   - Adds `impersonatedBy: adminId` field
   - Sets 1-hour expiration
   - Logs event in audit_logs

3. **Frontend stores tokens**
   - Saves original admin token to `localStorage.original_token`
   - Saves impersonation token to `localStorage.impersonation_token`
   - Saves impersonated user info to `localStorage.impersonation_user`
   - Replaces current token with impersonation token

4. **User is redirected**
   - Redirected to appropriate dashboard based on role
   - Buyer → `/buyer`
   - Seller → `/seller`
   - Driver → `/driver`

5. **Impersonation banner appears**
   - Shows at top of all pages
   - Displays impersonated user's name and role
   - Provides "Exit Impersonation" button

6. **Admin exits impersonation**
   - Clicks "Exit Impersonation" button
   - Original admin token is restored
   - Impersonation data is cleared
   - Redirected back to `/admin/users`

## Security Measures

### Backend Security
1. **Role Verification**
   - Only users with ADMIN role can impersonate
   - Checked via `requireAdmin` middleware

2. **Target User Validation**
   - Cannot impersonate other admins (403 Forbidden)
   - Cannot impersonate self (400 Bad Request)
   - User must exist in database

3. **Token Scoping**
   - Impersonation token expires in 1 hour
   - Token includes special flags for tracking
   - Token is signed with JWT secret

4. **Audit Trail**
   - All impersonation events logged
   - Includes IP address and user agent
   - Includes metadata about impersonated user

### Frontend Security
1. **Token Isolation**
   - Original admin token stored separately
   - Impersonation token used for all requests
   - Tokens never mixed or confused

2. **Visual Indicator**
   - Purple banner always visible during impersonation
   - Clear indication of impersonated user
   - Easy exit mechanism

3. **Automatic Cleanup**
   - All impersonation data cleared on exit
   - Original token restored properly
   - No residual impersonation state

## Files Modified/Created

### Backend (Already Existed)
- `src/modules/admin/admin.service.ts` - Impersonation logic
- `src/modules/admin/admin.controller.ts` - Impersonation endpoints
- `src/modules/admin/admin.routes.ts` - Route definitions
- `src/modules/admin/admin.repository.ts` - Audit logging

### Frontend (Newly Created/Modified)
- ✅ `frontend/src/components/ImpersonationBanner.tsx` - NEW
- ✅ `frontend/src/pages/AdminUsers.tsx` - MODIFIED (added impersonate button)
- ✅ `frontend/src/App.tsx` - MODIFIED (added banner)
- ✅ `frontend/src/services/admin.service.ts` - Already had impersonateUser method

### Testing
- ✅ `test-impersonation.js` - NEW (comprehensive test script)

## Testing

### Manual Testing Steps

1. **Start backend and frontend**
   ```bash
   # Backend
   cd msme-logistics-backend
   npm start

   # Frontend
   cd frontend
   npm run dev
   ```

2. **Login as admin**
   - Email: admin@test.com
   - Password: Test123!@#

3. **Navigate to Users page**
   - Click "Users" in header or sidebar
   - View list of all users

4. **Impersonate a buyer**
   - Find a buyer in the list
   - Click "Impersonate" button
   - Confirm in dialog
   - Should redirect to buyer dashboard
   - Purple banner should appear at top

5. **Test buyer functionality**
   - Browse products
   - Place an order
   - View order history
   - Verify everything works as buyer

6. **Exit impersonation**
   - Click "Exit Impersonation" in purple banner
   - Should redirect back to admin users page
   - Banner should disappear
   - Admin functionality restored

### Automated Testing

Run the test script:
```bash
node test-impersonation.js
```

Expected output:
```
✅ Admin can impersonate non-admin users
✅ Impersonation token works for user-specific endpoints
✅ Cannot impersonate other admins (security check)
✅ Impersonation events are logged in audit_logs
```

## API Examples

### Impersonate User
```bash
POST /api/v1/admin/impersonate/:userId
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user-uuid",
      "name": "John Doe",
      "role": "BUYER"
    },
    "expiresAt": "2026-03-02T15:30:00.000Z"
  }
}
```

### Exit Impersonation
```bash
POST /api/v1/admin/exit-impersonation
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "message": "Impersonation ended"
}
```

### View Impersonation Logs
```bash
GET /api/v1/admin/logs?action=IMPERSONATION_START
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "data": {
    "logs": [
      {
        "log_id": 1,
        "admin_id": "admin-uuid",
        "user_id": "user-uuid",
        "action": "IMPERSONATION_START",
        "metadata": {
          "impersonated_user": "John Doe",
          "impersonated_role": "BUYER"
        },
        "created_at": "2026-03-02T14:30:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 50
  }
}
```

## Use Cases

### Customer Support
- Admin can impersonate buyer to see exactly what they see
- Troubleshoot order placement issues
- Verify product visibility and pricing
- Test checkout flow from buyer's perspective

### Testing
- Test buyer/seller/driver workflows without switching accounts
- Verify role-based permissions
- Test features from different user perspectives
- Validate UI/UX for different roles

### Debugging
- Reproduce user-reported issues
- Investigate data inconsistencies
- Verify user-specific configurations
- Test edge cases with real user data

## Limitations

1. **Time Limit**
   - Impersonation token expires after 1 hour
   - Must re-impersonate if session expires

2. **Admin Restriction**
   - Cannot impersonate other admins
   - Cannot impersonate self

3. **No Nested Impersonation**
   - Cannot impersonate while already impersonating
   - Must exit current impersonation first

4. **Manual Exit Required**
   - Must manually click "Exit Impersonation"
   - Logging out doesn't automatically exit

## Future Enhancements

1. **Session Management**
   - Track active impersonation sessions
   - Allow admin to view all active impersonations
   - Auto-expire on admin logout

2. **Enhanced Logging**
   - Log all actions performed during impersonation
   - Separate audit trail for impersonated actions
   - Generate impersonation reports

3. **Notifications**
   - Notify user when admin impersonates them (optional)
   - Email summary of impersonation session
   - Alert on suspicious impersonation patterns

4. **Permissions**
   - Granular impersonation permissions
   - Restrict certain actions during impersonation
   - Read-only impersonation mode

## Conclusion

The impersonation feature is now fully functional with:
- ✅ Secure backend implementation
- ✅ User-friendly frontend interface
- ✅ Comprehensive audit logging
- ✅ Visual indicators and safety measures
- ✅ Automated testing

Admins can now effectively troubleshoot user issues, test functionality, and provide support without compromising security or user privacy.
