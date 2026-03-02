# Impersonation Feature - Final Fix

## Problem
After clicking impersonate, the page reloads but AdminDashboard is still being rendered and trying to call admin endpoints with the impersonation token, resulting in 403 errors.

## Root Cause
The issue is that after `window.location.href = '/?_t=' + Date.now()`, the page reloads but the `DashboardRouter` is still seeing an ADMIN user. This suggests that either:
1. The localStorage update isn't completing before the redirect
2. The browser is caching the old user object
3. There's a race condition where the old user is still in memory

## Solution
Instead of trying to update localStorage and immediately redirect, we need to ensure the user data is completely cleared and updated BEFORE any redirect happens. The best approach is to:

1. Clear ALL auth-related data from localStorage
2. Set the new impersonated user data
3. Use a more aggressive page reload that bypasses all caches

## Implementation

```typescript
const handleImpersonate = async (user: AdminUser) => {
  if (!confirm(`Impersonate ${user.name} (${user.role})? You will be logged in as this user.`)) return;
  
  setIsImpersonating(true);
  
  try {
    const result = await adminService.impersonateUser(user.user_id);
    
    // Store original admin credentials
    const currentToken = localStorage.getItem('token');
    const currentUser = localStorage.getItem('user');
    
    // CRITICAL: Clear EVERYTHING first
    localStorage.clear();
    
    // Now set impersonation data
    localStorage.setItem('original_token', currentToken || '');
    localStorage.setItem('original_user', currentUser || '');
    localStorage.setItem('impersonation_token', result.token);
    localStorage.setItem('impersonation_user', JSON.stringify(result.user));
    localStorage.setItem('token', result.token);
    localStorage.setItem('user', JSON.stringify(result.user));
    
    // Force complete page reload with cache bypass
    window.location.href = '/?_reload=' + Date.now();
  } catch (err) {
    console.error('Failed to impersonate user:', err);
    alert('Failed to impersonate user');
    setIsImpersonating(false);
  }
};
```

## Testing
1. Login as admin@test.com
2. Navigate to Admin > Users
3. Click "Impersonate" on a BUYER user
4. Page should reload and show BuyerDashboard (not AdminDashboard)
5. Impersonation banner should appear at the top
6. Click "Exit Impersonation" to return to admin panel

## Backend Verification
The backend is working correctly - test shows:
- Impersonation token has role: BUYER ✅
- Admin endpoints return 403 with impersonation token ✅
- Buyer endpoints work with impersonation token ✅

The issue is purely frontend routing/localStorage management.
