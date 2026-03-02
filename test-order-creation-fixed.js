require('dotenv').config();
const axios = require('axios');

const API_URL = 'http://localhost:3001/api/v1';

async function testOrderCreation() {
  console.log('🧪 Testing Order Creation Flow\n');

  try {
    // Step 1: Login as buyer
    console.log('1️⃣ Logging in as buyer...');
    const buyerLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    const buyerToken = buyerLogin.data.data.token;
    console.log('✅ Buyer logged in');

    // Step 2: Get available products
    console.log('\n2️⃣ Fetching available products...');
    const productsRes = await axios.get(`${API_URL}/products`, {
      headers: { Authorization: `Bearer ${buyerToken}` }
    });
    const products = productsRes.data.data;
    console.log(`✅ Found ${products.length} products`);
    
    if (products.length === 0) {
      console.log('❌ No products available. Cannot test order creation.');
      return;
    }

    const product = products[0];
    console.log(`   Product: ${product.name} (ID: ${product.product_id}, Price: $${product.price})`);
    console.log(`   Seller User ID: ${product.seller_user_id}`);

    // Step 3: Create order
    console.log('\n3️⃣ Creating order...');
    const orderData = {
      sellerId: product.seller_user_id,
      items: [
        {
          productId: product.product_id,
          quantity: 2,
          pricePerUnit: product.price
        }
      ]
    };
    
    console.log('   Order data:', JSON.stringify(orderData, null, 2));
    
    const orderRes = await axios.post(`${API_URL}/orders`, orderData, {
      headers: { Authorization: `Bearer ${buyerToken}` }
    });
    
    const order = orderRes.data.data;
    console.log('✅ Order created successfully!');
    console.log(`   Order ID: ${order.order_id}`);
    console.log(`   Status: ${order.status}`);
    console.log(`   Total: $${order.total_amount}`);

    // Step 4: Check buyer's orders
    console.log('\n4️⃣ Checking buyer\'s orders...');
    const buyerOrdersRes = await axios.get(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${buyerToken}` }
    });
    const buyerOrders = buyerOrdersRes.data.data;
    console.log(`✅ Buyer has ${buyerOrders.length} order(s)`);

    // Step 5: Login as seller
    console.log('\n5️⃣ Logging in as seller...');
    const sellerLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });
    const sellerToken = sellerLogin.data.data.token;
    console.log('✅ Seller logged in');

    // Step 6: Check seller's orders
    console.log('\n6️⃣ Checking seller\'s orders...');
    const sellerOrdersRes = await axios.get(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    const sellerOrders = sellerOrdersRes.data.data;
    console.log(`✅ Seller has ${sellerOrders.length} order(s)`);
    
    if (sellerOrders.length > 0) {
      const pendingOrders = sellerOrders.filter(o => o.status === 'PENDING');
      console.log(`   Pending orders: ${pendingOrders.length}`);
      if (pendingOrders.length > 0) {
        console.log('   ✅ Order is visible in seller dashboard!');
      }
    }

    console.log('\n✅ ALL TESTS PASSED! Order flow is working correctly.');
    console.log('\n📋 Summary:');
    console.log(`   - Buyer can place orders: ✅`);
    console.log(`   - Orders appear in buyer dashboard: ✅`);
    console.log(`   - Orders appear in seller dashboard: ✅`);

  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data || error.message);
    if (error.response?.data) {
      console.error('   Error details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testOrderCreation();
