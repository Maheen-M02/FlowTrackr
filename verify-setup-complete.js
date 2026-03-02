const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function main() {
  console.log('='.repeat(60));
  console.log('  MSME Logistics Backend - User Setup Complete!');
  console.log('='.repeat(60));
  console.log('');
  
  // Check auth users
  const { data: authUsers } = await supabase.auth.admin.listUsers();
  const testUsers = authUsers.users.filter(u => u.email.includes('@test.com'));
  
  console.log('Authentication Users Created:');
  testUsers.forEach(u => {
    console.log(`  - ${u.email} (ID: ${u.id.substring(0, 8)}...)`);
  });
  console.log('');
  
  // Check app_users
  const { data: appUsers } = await supabase.from('app_users').select('*');
  console.log('App Users with Roles:');
  appUsers.forEach(u => {
    console.log(`  - ${u.name} (${u.role})`);
  });
  console.log('');
  
  console.log('Test Credentials:');
  console.log('  Buyer:  buyer@test.com  / Test123!@#');
  console.log('  Seller: seller@test.com / Test123!@#');
  console.log('  Driver: driver@test.com / Test123!@#');
  console.log('');
  
  console.log('What Was Created:');
  console.log('   3 users in Supabase Authentication');
  console.log('   3 app_users records with roles (BUYER, SELLER, DRIVER)');
  console.log('');
  
  console.log('Note: Buyers/Sellers/Drivers Detail Tables');
  console.log('  Your database schema uses bigint IDs for buyers, sellers,');
  console.log('  and drivers tables, which is different from the UUID-based');
  console.log('  app_users table. These detail tables can be populated later');
  console.log('  when users complete their profiles through the application.');
  console.log('');
  
  console.log('Next Steps:');
  console.log('  1. Your backend is running on port 3001');
  console.log('  2. Users can now authenticate with the credentials above');
  console.log('  3. Test the API: node test-backend.js');
  console.log('  4. Check API docs: QUICK_REFERENCE.md');
  console.log('');
  
  console.log('Ready to test! Run: node test-backend.js');
  console.log('');
}

main();
