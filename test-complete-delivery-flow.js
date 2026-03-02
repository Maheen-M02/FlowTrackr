const axios = require('axios');

async function testCompleteFlow() {
  try {
    // 1. Login as driver
    console.log('1. Logging in as driver...');
    const loginRes = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'driver@test.com',
      password: 'Test123!@#'
    });
    
    const token = loginRes.data.data.token;
    const userId = loginRes.data.data.user.user_id;
    console.log('✓ Driver logged in');
    console.log('  User ID:', userId);

    // 2. Get driver's shipments
    console.log('\n2. Getting driver shipments...');
    const shipmentsRes = await axios.get('http://localhost:3001/api/v1/shipments/driver/my-deliveries', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    console.log('✓ Found shipments:', shipmentsRes.data.data.length);
    if (shipmentsRes.data.data.length > 0) {
      const shipment = shipmentsRes.data.data[0];
      console.log('  First shipment:', shipment.shipment_id, 'Status:', shipment.status);
      
      // 3. Try to complete delivery with OTP
      if (shipment.status === 'DELIVERED') {
        console.log('\n3. Completing delivery with OTP...');
        try {
          const completeRes = await axios.patch(
            `http://localhost:3001/api/v1/shipments/${shipment.shipment_id}/status`,
            {
              status: 'COMPLETED',
              otp: '995912' // The OTP we reset earlier
            },
            {
              headers: { 'Authorization': `Bearer ${token}` }
            }
          );
          
          console.log('✓ Delivery completed successfully!');
          console.log('  New status:', completeRes.data.data.status);
        } catch (error) {
          console.error('✗ Complete delivery failed:');
          console.error('  Status:', error.response?.status);
          console.error('  Error:', error.response?.data);
        }
      } else {
        console.log(`  Shipment is ${shipment.status}, not DELIVERED`);
      }
    }

  } catch (error) {
    if (error.response) {
      console.error('✗ Error:', error.response.status);
      console.error('  Data:', error.response.data);
    } else {
      console.error('✗ Error:', error.message);
    }
  }
}

testCompleteFlow();
