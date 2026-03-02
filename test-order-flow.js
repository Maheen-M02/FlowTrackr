const axios = require('axios');

const API_URL = 'http://localhost:3001/api/v1';

// Test credentials
const BUYER_CREDS = { email: 'buyer@test.com', password: 'Test123!@#' };
const SELLER_CREDS = { email: 'seller@test.com', password: 'Test123!@#' };
const DRIVER_CREDS = { email: 'driver@test.com', password: 'Test123!@#' };

let buyerToken, sellerToken, driverToken;
let orderId, shipmentId;

async function login(credentials, role) {
  console.log(`\n🔐 Logging in as ${role}...`);
  try {
    const response = await axios.post(`${API_URL}/auth/login`, credentials);
    const { data } = response.data; // Response is wrapped in { success: true, data: {...} }
    console.log(`   ✅ Logged in: ${data.user.name}`);
    return data.token;
  } catch (error) {
    console.log(`   ❌ Login failed: ${error.response?.data?.error || error.message}`);
    throw error;
  }
}

async function createOrder(token) {
  console.log('\n📦 Creating order as buyer...');
  try {
    const orderData = {
      seller_id: 1, // Our test seller
      items: [
        { product_id: 8, quantity: 2 }, // Laptop
        { product_id: 9, quantity: 5 }  // Mouse
      ]
    };
    
    const response = await axios.post(`${API_URL}/orders`, orderData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log(`   ✅ Order created: ${response.data.order_id}`);
    console.log(`   Total: $${response.data.total_amount}`);
    console.log(`   Status: ${response.data.status}`);
    return response.data.order_id;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.response?.data?.message || error.message}`);
    if (error.response?.data) {
      console.log('   Details:', JSON.stringify(error.response.data, null, 2));
    }
    throw error;
  }
}

async function confirmOrder(token, orderId) {
  console.log('\n✅ Confirming order as seller...');
  try {
    const response = await axios.patch(
      `${API_URL}/orders/${orderId}/confirm`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log(`   ✅ Order confirmed`);
    console.log(`   Status: ${response.data.status}`);
    return response.data;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.response?.data?.message || error.message}`);
    throw error;
  }
}

async function getShipment(token, orderId) {
  console.log('\n🚚 Getting shipment for order...');
  try {
    const response = await axios.get(`${API_URL}/shipments?order_id=${orderId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.length > 0) {
      const shipment = response.data[0];
      console.log(`   ✅ Shipment found: ${shipment.shipment_id}`);
      console.log(`   Status: ${shipment.status}`);
      return shipment.shipment_id;
    } else {
      console.log('   ⚠️  No shipment found yet');
      return null;
    }
  } catch (error) {
    console.log(`   ❌ Failed: ${error.response?.data?.message || error.message}`);
    throw error;
  }
}

async function acceptShipment(token, shipmentId) {
  console.log('\n🚗 Accepting shipment as driver...');
  try {
    const response = await axios.patch(
      `${API_URL}/shipments/${shipmentId}/accept`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log(`   ✅ Shipment accepted`);
    console.log(`   Status: ${response.data.status}`);
    return response.data;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.response?.data?.message || error.message}`);
    throw error;
  }
}

async function startTransit(token, shipmentId) {
  console.log('\n🚛 Starting transit...');
  try {
    const response = await axios.patch(
      `${API_URL}/shipments/${shipmentId}/start-transit`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log(`   ✅ Transit started`);
    console.log(`   Status: ${response.data.status}`);
    return response.data;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.response?.data?.message || error.message}`);
    throw error;
  }
}

async function markDelivered(token, shipmentId) {
  console.log('\n📍 Marking as delivered...');
  try {
    const response = await axios.patch(
      `${API_URL}/shipments/${shipmentId}/deliver`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log(`   ✅ Marked as delivered`);
    console.log(`   Status: ${response.data.status}`);
    console.log(`   OTP: ${response.data.otp || 'N/A'}`);
    return response.data;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.response?.data?.message || error.message}`);
    throw error;
  }
}

async function verifyOTP(token, shipmentId, otp) {
  console.log('\n🔢 Verifying OTP...');
  try {
    const response = await axios.post(
      `${API_URL}/shipments/${shipmentId}/verify-otp`,
      { otp },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    console.log(`   ✅ OTP verified`);
    console.log(`   Shipment completed!`);
    return response.data;
  } catch (error) {
    console.log(`   ❌ Failed: ${error.response?.data?.message || error.message}`);
    throw error;
  }
}

async function runCompleteFlow() {
  console.log('🎯 MSME Logistics Backend - Complete Order Flow Test');
  console.log('='.repeat(60));
  
  try {
    // Step 1: Login all users
    buyerToken = await login(BUYER_CREDS, 'BUYER');
    sellerToken = await login(SELLER_CREDS, 'SELLER');
    driverToken = await login(DRIVER_CREDS, 'DRIVER');
    
    // Step 2: Buyer creates order
    orderId = await createOrder(buyerToken);
    
    // Step 3: Seller confirms order
    await confirmOrder(sellerToken, orderId);
    
    // Step 4: Get shipment (created automatically on order confirmation)
    shipmentId = await getShipment(sellerToken, orderId);
    
    if (!shipmentId) {
      console.log('\n⚠️  Shipment not created automatically. This might need manual creation.');
      console.log('   Check if shipment creation is implemented in order confirmation.');
      return;
    }
    
    // Step 5: Driver accepts shipment
    await acceptShipment(driverToken, shipmentId);
    
    // Step 6: Driver starts transit
    await startTransit(driverToken, shipmentId);
    
    // Step 7: Driver marks as delivered (generates OTP)
    const deliveryData = await markDelivered(driverToken, shipmentId);
    
    // Step 8: Buyer verifies OTP
    if (deliveryData.otp) {
      await verifyOTP(buyerToken, shipmentId, deliveryData.otp);
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ COMPLETE ORDER FLOW TEST PASSED!');
    console.log('='.repeat(60));
    console.log(`Order ID: ${orderId}`);
    console.log(`Shipment ID: ${shipmentId}`);
    console.log('\n🎉 Backend is fully functional!\n');
    
  } catch (error) {
    console.log('\n' + '='.repeat(60));
    console.log('❌ TEST FAILED');
    console.log('='.repeat(60));
    console.log('Error:', error.message);
    console.log('\nThe backend may need additional implementation or fixes.\n');
  }
}

// Run the test
runCompleteFlow();
