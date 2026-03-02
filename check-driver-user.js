/**
 * Check driver user in database
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDriver() {
  console.log('Checking driver user...\n');
  
  try {
    // Check app_users table for driver
    const { data: appUsers, error: appError } = await supabase
      .from('app_users')
      .select('*')
      .eq('role', 'DRIVER');
    
    if (appError) {
      console.log('Error querying app_users:', appError.message);
    } else {
      console.log('Driver users in app_users:');
      console.table(appUsers);
    }
    
    // Check drivers table
    const { data: drivers, error: driverError } = await supabase
      .from('drivers')
      .select('*');
    
    if (driverError) {
      console.log('\nError querying drivers:', driverError.message);
    } else {
      console.log('\nDrivers in drivers table:');
      console.table(drivers);
    }
    
    // Check auth.users for driver email
    const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
    
    if (authError) {
      console.log('\nError listing auth users:', authError.message);
    } else {
      const driverAuthUsers = authData.users.filter(u => u.email === 'driver@test.com');
      console.log('\nDriver in auth.users:');
      console.table(driverAuthUsers.map(u => ({
        id: u.id,
        email: u.email,
        created_at: u.created_at,
        email_confirmed: u.email_confirmed_at ? 'Yes' : 'No'
      })));
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkDriver();
