const https = require('https');

console.log('🔍 Testing Supabase Connection...\n');

const options = {
  hostname: 'jpzxlfpovkscgfhjalkx.supabase.co',
  port: 443,
  path: '/rest/v1/',
  method: 'GET',
  timeout: 10000,
  headers: {
    'User-Agent': 'Node.js Connection Test'
  }
};

const startTime = Date.now();

const req = https.request(options, (res) => {
  const duration = Date.now() - startTime;
  console.log('✅ SUCCESS! Connection established');
  console.log(`   Status: ${res.statusCode}`);
  console.log(`   Time: ${duration}ms`);
  console.log('\n✅ Your Supabase connection is working!');
  console.log('   You can now use the backend normally.');
});

req.on('error', (error) => {
  const duration = Date.now() - startTime;
  console.error('❌ FAILED! Connection error');
  console.error(`   Error: ${error.message}`);
  console.error(`   Time: ${duration}ms`);
  console.error('\n❌ Cannot reach Supabase servers');
  console.error('   Possible causes:');
  console.error('   - Internet connection issues');
  console.error('   - Firewall blocking HTTPS');
  console.error('   - VPN/Proxy interference');
  console.error('   - ISP blocking cloud services');
  console.error('\n💡 Try:');
  console.error('   1. Check your internet connection');
  console.error('   2. Disable VPN/Proxy temporarily');
  console.error('   3. Try mobile hotspot');
  console.error('   4. Check Windows Firewall settings');
});

req.on('timeout', () => {
  console.error('❌ TIMEOUT! Connection took too long (>10 seconds)');
  console.error('\n❌ Supabase is unreachable from your network');
  console.error('   This is a network connectivity issue.');
  console.error('\n💡 Recommended actions:');
  console.error('   1. Switch to a different network (mobile hotspot)');
  console.error('   2. Wait a few minutes and try again');
  console.error('   3. Check if your ISP is blocking connections');
  req.destroy();
});

req.end();

console.log('⏳ Waiting for response (timeout: 10 seconds)...\n');
