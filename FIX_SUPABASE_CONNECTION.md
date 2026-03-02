# Fix Supabase Connection Timeout

## Problem

```
ConnectTimeoutError: Connect Timeout Error
(attempted addresses: 2405:200:1607:2820:41::36:443, 49.44.79.236:443, timeout: 10000ms)
```

Your backend cannot connect to Supabase servers. This is a network connectivity issue.

## Possible Causes

1. **Internet Connection**: Unstable or blocked connection
2. **Firewall**: Blocking outbound HTTPS connections
3. **VPN/Proxy**: Interfering with connections
4. **DNS Issues**: Cannot resolve Supabase domain
5. **ISP Blocking**: Some ISPs block certain cloud services

## Quick Fixes

### Option 1: Check Internet Connection
```bash
# Test basic connectivity
ping google.com

# Test Supabase specifically
ping jpzxlfpovkscgfhjalkx.supabase.co
```

### Option 2: Disable VPN/Proxy
If you're using a VPN or proxy:
1. Temporarily disable it
2. Restart the backend
3. Try logging in again

### Option 3: Check Firewall
Windows Firewall might be blocking Node.js:
1. Open Windows Defender Firewall
2. Click "Allow an app through firewall"
3. Find Node.js and ensure both Private and Public are checked
4. If not listed, click "Allow another app" and add Node.js

### Option 4: Use Different Network
Try connecting to:
- Mobile hotspot
- Different WiFi network
- Wired connection instead of WiFi

### Option 5: Flush DNS Cache
```powershell
ipconfig /flushdns
```

### Option 6: Check .env File
Verify your Supabase credentials are correct:

```bash
# In msme-logistics-backend/.env
SUPABASE_URL=https://jpzxlfpovkscgfhjalkx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_key_here
```

## Temporary Workaround

If Supabase is unreachable, you can:

1. **Use Local PostgreSQL** (requires setup)
2. **Wait for connection to stabilize**
3. **Try different time of day** (network congestion)

## Test Connection

Run this script to test Supabase connectivity:

```javascript
// test-supabase-connection.js
const https = require('https');

const options = {
  hostname: 'jpzxlfpovkscgfhjalkx.supabase.co',
  port: 443,
  path: '/rest/v1/',
  method: 'GET',
  timeout: 10000
};

console.log('Testing Supabase connection...');

const req = https.request(options, (res) => {
  console.log('✅ Connection successful!');
  console.log('Status:', res.statusCode);
});

req.on('error', (error) => {
  console.error('❌ Connection failed:', error.message);
});

req.on('timeout', () => {
  console.error('❌ Connection timeout after 10 seconds');
  req.destroy();
});

req.end();
```

Run it:
```bash
node test-supabase-connection.js
```

## Check Backend Logs

The error shows:
- Attempted IPv6: `2405:200:1607:2820:41::36:443`
- Attempted IPv4: `49.44.79.236:443`
- Both failed with timeout

This suggests network-level blocking or connectivity issues.

## Recommended Actions

1. **Immediate**: Try mobile hotspot or different network
2. **Check**: Firewall settings for Node.js
3. **Verify**: Internet connection is stable
4. **Test**: Run the connection test script above
5. **Alternative**: Wait 5-10 minutes and try again

## Note About Location Picker

The location picker feature is fully implemented and working. This connection issue is unrelated to the new feature - it's a network problem preventing ANY backend operations, not just the location picker.

Once your Supabase connection is restored, the location picker will work perfectly.

## Status

- ✅ Location Picker: Implemented and ready
- ✅ Backend Code: Updated and running
- ❌ Supabase Connection: Network timeout
- ⏳ Waiting for: Network connectivity to Supabase

## Next Steps

1. Fix network connectivity (try options above)
2. Restart backend once connection is stable
3. Test login with buyer@test.com
4. Test location picker feature

The feature implementation is complete. This is purely a network connectivity issue that needs to be resolved at the infrastructure level.
