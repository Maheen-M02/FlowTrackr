const axios = require('axios');
require('dotenv').config();

const API_BASE = 'http://localhost:3001/api/v1';

let buyerToken, sellerToken;

async function testCompleteOrderFlow() {
  console.log('🛒 Testing Complete Order Flow\n');
  console.log('=' .repeat(60));

  try {
    // Step 1: Login as buyer
    console.log('\n1️⃣ Logging in as BUYER...');
    const buyerLogin = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    buyerToken = buyerLogin.data.data.token;
    const buyerId = buyerLogin.data.data.user.id;
    console.log('✅ Buyer logged in:', buyerLogin.data.data.user.name);
    console.log('   Buyer ID:', buyerId);

    // Step 2: Login as seller
    console.log('\n2️⃣ Logging in as SELLER...');
    const sellerLogin = await axios.post(`${API_BASE}/auth/login`, {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });
    sellerToken = sellerLogin.data.data.token;
    const sellerId = sellerLogin.data.data.user.id;
    console.log('✅ Seller logged in:', sellerLogin.data.data.user.name);
    console.log('   Seller ID:', sellerId);

    // Step 3: Get products as buyer
    console.log('\n3️⃣ Getting products as BUYER...');
    const productsRes = await axios.get(`${API_BASE}/products`, {
      headers: { Authorization: `Bearer ${buyerToken}` }
    });
    const products = productsRes.data.data;
    console.log(`✅ Found ${products.length} products`);
    
    if (products.length === 0) {
      console.log('❌ No products available! Cannot create order.');
      return;
    }

    // Pick first 2 products
    const product1 = products[0];
    const product2 = products[1] || products[0];
    console.log(`   Product 1: ${product1.name} - $${product1.price}`);
    console.log(`   Product 2: ${product2.name} - $${product2.price}`);

    // Step 4: Create order as buyer
    console.log('\n4️⃣ Creating ORDER as BUYER...');
    const orderData = {
      sellerId: sellerId,
      items: [
        {
          productId: product1.product_id,
          quantity: 2,
          pricePerUnit: product1.price
        },
        {
          productId: product2.product_id,
          quantity: 1,
          pricePerUnit: product2.price
        }
      ]
    };
    
    console.log('   Order data:', JSON.stringify(orderData, null, 2));
    
    const createOrderRes = await axios.post(`${API_BASE}/orders`, orderData, {
      headers: { Authorization: `Bearer ${buyerToken}` }
    });
    
    const newOrder = createOrderRes.data.data;
    console.log('✅ Order created successfully!');
    console.log('   Order ID:', newOrder.order_id);
    console.log('   Status:', newOrder.status);
    console.log('   Total:', newOrder.total_amount);

    // Step 5: Check buyer's orders
    console.log('\n5️⃣ Checking BUYER\'s orders...');
    const buyerOrdersRes = await axios.get(`${API_BASE}/orders`, {
      headers: { Authorization: `Bearer ${buyerToken}` }
    });
    const buyerOrders = buyerOrdersRes.data.data;
    console.log(`✅ Buyer has ${buyerOrders.length} order(s)`);
    buyerOrders.forEach(order => {
      console.log(`   - Order #${order.order_id}: ${order.status} - $${order.total_amount}`);
    });

    // Step 6: Check seller's orders (THIS IS THE KEY TEST!)
    console.log('\n6️⃣ Checking SELLER\'s orders...');
    const sellerOrdersRes = await axios.get(`${API_BASE}/orders`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    const sellerOrders = sellerOrdersRes.data.data;
    console.log(`✅ Seller has ${sellerOrders.length} order(s)`);
    
    if (sellerOrders.length === 0) {
      console.log('❌ PROBLEM: Seller cannot see the order!');
      console.log('   The order was created but is not visible to the seller.');
    } else {
      sellerOrders.forEach(order => {
        console.log(`   - Order #${order.order_id}: ${order.status} - $${order.total_amount}`);
        if (order.order_id === newOrder.order_id) {
          console.log('   ✅ NEW ORDER IS VISIBLE TO SELLER!');
        }
      });
    }

    // Step 7: Seller confirms the order
    if (sellerOrders.length > 0) {
      console.log('\n7️⃣ SELLER confirming the order...');
      const confirmRes = await axios.post(
        `${API_BASE}/orders/${newOrder.order_id}/confirm`,
        {},
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );
      console.log('✅ Order confirmed!');
      console.log('   New status:', confirmRes.data.data.status);
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('\n🎉 ORDER FLOW TEST COMPLETE!\n');
    console.log('Summary:');
    console.log(`   ✅ Buyer created order: #${newOrder.order_id}`);
    console.log(`   ✅ Buyer can see order: ${buyerOrders.length > 0 ? 'YES' : 'NO'}`);
    console.log(`   ${sellerOrders.length > 0 ? '✅' : '❌'} Seller can see order: ${sellerOrders.length > 0 ? 'YES' : 'NO'}`);
    
    if (sellerOrders.length > 0) {
      console.log('\n✅ PERFECT! The order flow works correctly!');
      console.log('   Buyer creates order → Seller sees it → Seller can confirm/reject');
    } else {
      console.log('\n❌ ISSUE: Seller cannot see buyer\'s orders!');
      console.log('   Need to investigate the orders repository/service.');
    }

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testCompleteOrderFlow();
