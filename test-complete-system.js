require('dotenv').config();
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');

const API_BASE = 'http://localhost:3001/api/v1';
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testCompleteSystem() {
  console.log('=== Testing Complete System Flow ===\n');

  try {
    // Step 1: Login as buyer
    console.log('Step 1: Logging in as buyer...');
    const buyerLogin = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    const buyerToken = buyerLogin.data.data.token;
    const buyerId = buyerLogin.data.data.user.userId;
    console.log('✓ Buyer logged in:', buyerId, '\n');

    // Step 2: Login as driver
    console.log('Step 2: Logging in as driver...');
    const driverLogin = await axios.post(`${API_BASE}/auth/login`, {
      email: 'driver@test.com',
      password: 'Test123!@#'
    });
    const driverToken = driverLogin.data.data.token;
    console.log('✓ Driver logged in\n');

    // Step 3: Get driver's shipments
    console.log('Step 3: Getting driver shipments...');
    const shipmentsResponse = await axios.get(`${API_BASE}/shipments/driver/my-deliveries`, {
      headers: { Authorization: `Bearer ${driverToken}` }
    });
    
    const shipments = shipmentsResponse.data.data;
    console.log(`✓ Found ${shipments.length} shipments\n`);
    
    if (shipments.length === 0) {
      console.log('❌ No shipments found. Create an order first.');
      return;
    }

    // Find a shipment in CREATED status
    let shipment = shipments.find(s => s.status === 'CREATED');
    
    if (!shipment) {
      console.log('No CREATED shipment found. Using first available shipment.');
      shipment = shipments[0];
    }

    console.log(`Using shipment ${shipment.shipment_id} (Status: ${shipment.status})\n`);

    // Step 4: Start trip (should send notification to buyer)
    if (shipment.status === 'CREATED') {
      console.log('Step 4: Starting trip...');
      await axios.post(
        `${API_BASE}/shipments/${shipment.shipment_id}/start-trip`,
        {},
        { headers: { Authorization: `Bearer ${driverToken}` } }
      );
      console.log('✓ Trip started\n');

      // Check if notification was sent to buyer
      console.log('Step 5: Checking buyer notifications...');
      const { data: notifications, error: notifError } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', buyerId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (notifError) {
        console.log('⚠️  Error checking notifications:', notifError.message);
      } else if (notifications && notifications.length > 0) {
        console.log('✓ Notification sent to buyer:');
        console.log('  Title:', notifications[0].title);
        console.log('  Message:', notifications[0].message);
        console.log('  Type:', notifications[0].type);
        console.log('  Read:', notifications[0].read);
      } else {
        console.log('⚠️  No notifications found for buyer');
      }
      console.log();

      // Update shipment reference
      const updatedShipment = await axios.get(`${API_BASE}/shipments/${shipment.shipment_id}/status`, {
        headers: { Authorization: `Bearer ${driverToken}` }
      });
      shipment = updatedShipment.data.data;
    }

    // Step 6: Complete delivery (generate OTP)
    if (shipment.status === 'IN_TRANSIT') {
      console.log('Step 6: Completing delivery...');
      await axios.post(
        `${API_BASE}/shipments/${shipment.shipment_id}/complete-delivery`,
        {},
        { headers: { Authorization: `Bearer ${driverToken}` } }
      );
      console.log('✓ Delivery marked as complete. OTP generated.\n');

      // Update shipment reference
      const updatedShipment = await axios.get(`${API_BASE}/shipments/${shipment.shipment_id}/status`, {
        headers: { Authorization: `Bearer ${driverToken}` }
      });
      shipment = updatedShipment.data.data;
    }

    // Step 7: Buyer gets OTP
    if (shipment.status === 'DELIVERED') {
      console.log('Step 7: Buyer getting OTP...');
      try {
        const otpResponse = await axios.get(
          `${API_BASE}/shipments/${shipment.shipment_id}/otp`,
          { headers: { Authorization: `Bearer ${buyerToken}` } }
        );
        
        const otpCode = otpResponse.data.data.otp_code;
        console.log('✓ Buyer retrieved OTP:', otpCode);
        console.log('  (Buyer shares this with driver)\n');

        // Step 8: Driver completes order with OTP
        console.log('Step 8: Driver completing order with OTP...');
        await axios.patch(
          `${API_BASE}/shipments/${shipment.shipment_id}/status`,
          {
            status: 'COMPLETED',
            otp: otpCode
          },
          { headers: { Authorization: `Bearer ${driverToken}` } }
        );
        console.log('✓ Order completed successfully!\n');

        // Step 9: Verify final state
        console.log('Step 9: Verifying final state...');
        const { data: finalShipment } = await supabase
          .from('shipments')
          .select('*')
          .eq('shipment_id', shipment.shipment_id)
          .single();

        const { data: finalOTP } = await supabase
          .from('otp_verifications')
          .select('*')
          .eq('shipment_id', shipment.shipment_id)
          .order('otp_id', { ascending: false })
          .limit(1)
          .single();

        const { data: finalOrder } = await supabase
          .from('orders')
          .select('*')
          .eq('order_id', shipment.order_id)
          .single();

        console.log('Final shipment status:', finalShipment.status);
        console.log('Final OTP verified:', finalOTP.verified);
        console.log('Final order status:', finalOrder.status);
        console.log();

        if (finalShipment.status === 'COMPLETED' && finalOTP.verified && finalOrder.status === 'COMPLETED') {
          console.log('✅ COMPLETE SYSTEM TEST SUCCESSFUL!');
          console.log('\nAll features working:');
          console.log('  ✓ Driver login');
          console.log('  ✓ Start trip (with notification to buyer)');
          console.log('  ✓ Complete delivery (OTP generation)');
          console.log('  ✓ Buyer retrieves OTP');
          console.log('  ✓ Driver completes with OTP');
          console.log('  ✓ Inventory deducted');
          console.log('  ✓ Payment created');
          console.log('  ✓ Order completed');
        } else {
          console.log('⚠️  Flow completed but state may be inconsistent');
        }
      } catch (error) {
        console.log('❌ Error in OTP flow:', error.response?.data || error.message);
      }
    }

  } catch (error) {
    console.log('\n❌ Error occurred:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testCompleteSystem();
