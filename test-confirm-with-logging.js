const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testConfirmWithLogging() {
  try {
    console.log('=== DETAILED ORDER CONFIRMATION TEST ===\n');

    // Step 1: Check driver exists and is available
    console.log('1. Checking driver...');
    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('*')
      .eq('status', 'AVAILABLE')
      .limit(1)
      .single();

    if (driverError || !driver) {
      console.error('❌ No available driver found!');
      console.error('Error:', driverError);
      
      // Check all drivers
      const { data: allDrivers } = await supabase
        .from('drivers')
        .select('*');
      console.log('All drivers:', allDrivers);
      return;
    }

    console.log('✅ Driver found:', {
      driver_id: driver.driver_id,
      user_id: driver.user_id,
      status: driver.status
    });
    console.log();

    // Step 2: Get a pending order
    console.log('2. Getting pending order...');
    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .eq('status', 'PENDING')
      .limit(1)
      .single();

    if (!order) {
      console.log('❌ No pending orders');
      return;
    }

    console.log('✅ Order found:', order.order_id);
    console.log();

    // Step 3: Login as seller
    console.log('3. Logging in as seller...');
    const loginResponse = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Logged in');
    console.log();

    // Step 4: Confirm order
    console.log(`4. Confirming order ${order.order_id}...`);
    
    try {
      const confirmResponse = await axios.post(
        `http://localhost:3001/api/v1/orders/${order.order_id}/confirm`,
        {},
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      console.log('✅ SUCCESS!');
      console.log('Response:', JSON.stringify(confirmResponse.data, null, 2));

    } catch (error) {
      console.error('❌ FAILED');
      console.error('Status:', error.response?.status);
      console.error('Error:', error.response?.data);
      
      // Check backend logs hint
      console.log('\n💡 Check backend terminal for detailed error logs');
      console.log('Look for lines starting with "Error" or stack traces');
    }

  } catch (error) {
    console.error('Unexpected error:', error.message);
  }
}

testConfirmWithLogging();
