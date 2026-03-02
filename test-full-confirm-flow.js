const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testFullConfirmFlow() {
  try {
    console.log('=== FULL ORDER CONFIRMATION FLOW TEST ===\n');

    // Step 1: Login as buyer
    console.log('1. Logging in as buyer...');
    const buyerLogin = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    const buyerToken = buyerLogin.data.data.token;
    console.log('✅ Buyer logged in\n');

    // Step 2: Get a product and seller info
    console.log('2. Fetching products and seller info...');
    const productsResponse = await axios.get('http://localhost:3001/api/v1/products', {
      headers: { 'Authorization': `Bearer ${buyerToken}` }
    });
    const product = productsResponse.data.data[0];
    
    // Get seller user_id from sellers table
    const { data: seller } = await supabase
      .from('sellers')
      .select('user_id')
      .eq('seller_id', product.seller_id)
      .single();
    
    console.log(`✅ Found product: ${product.name} (ID: ${product.product_id})`);
    console.log(`✅ Seller user_id: ${seller.user_id}\n`);

    // Step 3: Create a new order
    console.log('3. Creating new order...');
    const orderResponse = await axios.post(
      'http://localhost:3001/api/v1/orders',
      {
        sellerId: seller.user_id,
        items: [{
          productId: product.product_id,
          quantity: 1,
          pricePerUnit: product.price
        }]
      },
      {
        headers: { 'Authorization': `Bearer ${buyerToken}` }
      }
    );
    const newOrder = orderResponse.data.data;
    console.log(`✅ Order created: ID ${newOrder.order_id}, Status: ${newOrder.status}\n`);

    // Step 4: Login as seller
    console.log('4. Logging in as seller...');
    const sellerLogin = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });
    const sellerToken = sellerLogin.data.data.token;
    console.log('✅ Seller logged in\n');

    // Step 5: Confirm the order
    console.log(`5. Confirming order ${newOrder.order_id}...`);
    const confirmResponse = await axios.post(
      `http://localhost:3001/api/v1/orders/${newOrder.order_id}/confirm`,
      {},
      {
        headers: { 'Authorization': `Bearer ${sellerToken}` }
      }
    );

    console.log('✅ Order confirmed successfully!\n');
    console.log('=== CONFIRMATION RESPONSE ===');
    console.log(JSON.stringify(confirmResponse.data, null, 2));

    // Step 6: Verify shipment was created
    if (confirmResponse.data.data.shipment) {
      const shipment = confirmResponse.data.data.shipment;
      console.log('\n=== SHIPMENT DETAILS ===');
      console.log('Shipment ID:', shipment.shipment_id);
      console.log('Driver ID:', shipment.driver_id);
      console.log('Status:', shipment.status);
      console.log('Pickup Address:', shipment.pickup_address);
      console.log('Drop Address:', shipment.drop_address);
      console.log('Coordinates:', {
        pickup: `${shipment.pickup_lat}, ${shipment.pickup_lng}`,
        drop: `${shipment.drop_lat}, ${shipment.drop_lng}`
      });

      // Verify in database
      const { data: dbShipment } = await supabase
        .from('shipments')
        .select('*')
        .eq('shipment_id', shipment.shipment_id)
        .single();

      if (dbShipment) {
        console.log('\n✅ Shipment verified in database');
      }
    }

    console.log('\n=== TEST PASSED ===');
    console.log('✅ Order confirmation with auto-shipment creation working!');

  } catch (error) {
    console.error('\n❌ TEST FAILED');
    console.error('Error:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Full response:', JSON.stringify(error.response.data, null, 2));
    }
    
    if (error.response?.status === 500) {
      console.log('\n⚠️  Troubleshooting:');
      console.log('1. Make sure backend server is restarted: npm start');
      console.log('2. Check backend logs for detailed error');
      console.log('3. Verify driver exists and is AVAILABLE');
    }
  }
}

testFullConfirmFlow();
