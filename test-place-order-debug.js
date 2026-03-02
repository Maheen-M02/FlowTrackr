const axios = require('axios');
require('dotenv').config();

const API_BASE = 'http://localhost:3001/api/v1';

async function testPlaceOrder() {
  console.log('🔍 Debugging Order Placement Issue\n');

  try {
    // Step 1: Login as buyer
    console.log('1️⃣ Logging in as buyer...');
    const loginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    const token = loginRes.data.data.token;
    const buyerId = loginRes.data.data.user.id;
    console.log('✅ Logged in');
    console.log('   Buyer ID:', buyerId);
    console.log('   Token:', token.substring(0, 20) + '...\n');

    // Step 2: Get products
    console.log('2️⃣ Getting products...');
    const productsRes = await axios.get(`${API_BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const products = productsRes.data.data;
    console.log(`✅ Found ${products.length} products`);
    
    if (products.length > 0) {
      const product = products[0];
      console.log('\nFirst product details:');
      console.log('   product_id:', product.product_id, '(type:', typeof product.product_id + ')');
      console.log('   seller_id:', product.seller_id, '(type:', typeof product.seller_id + ')');
      console.log('   seller_user_id:', product.seller_user_id, '(type:', typeof product.seller_user_id + ')');
      console.log('   name:', product.name);
      console.log('   price:', product.price, '(type:', typeof product.price + ')');
    } else {
      console.log('❌ No products available!');
      return;
    }

    // Step 3: Prepare order data (exactly as frontend sends it)
    console.log('\n3️⃣ Preparing order data...');
    const product1 = products[0];
    const product2 = products[1] || products[0];
    
    const orderData = {
      sellerId: product1.seller_user_id,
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

    console.log('Order data to send:');
    console.log(JSON.stringify(orderData, null, 2));
    console.log('\nField types:');
    console.log('   sellerId:', typeof orderData.sellerId);
    console.log('   items[0].productId:', typeof orderData.items[0].productId);
    console.log('   items[0].quantity:', typeof orderData.items[0].quantity);
    console.log('   items[0].pricePerUnit:', typeof orderData.items[0].pricePerUnit);

    // Step 4: Try to place order
    console.log('\n4️⃣ Placing order...');
    const orderRes = await axios.post(`${API_BASE}/orders`, orderData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('\n✅ ORDER PLACED SUCCESSFULLY!');
    console.log('Order response:');
    console.log(JSON.stringify(orderRes.data, null, 2));

    // Step 5: Verify order appears for buyer
    console.log('\n5️⃣ Checking buyer\'s orders...');
    const buyerOrdersRes = await axios.get(`${API_BASE}/orders`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`✅ Buyer has ${buyerOrdersRes.data.data.length} order(s)`);

    // Step 6: Login as seller and check orders
    console.log('\n6️⃣ Logging in as seller...');
    const sellerLoginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });
    const sellerToken = sellerLoginRes.data.data.token;
    console.log('✅ Seller logged in');

    console.log('\n7️⃣ Checking seller\'s orders...');
    const sellerOrdersRes = await axios.get(`${API_BASE}/orders`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    console.log(`✅ Seller has ${sellerOrdersRes.data.data.length} order(s)`);

    if (sellerOrdersRes.data.data.length > 0) {
      console.log('\n🎉 SUCCESS! Order flow is working!');
      console.log('   - Buyer placed order');
      console.log('   - Order appears in buyer\'s dashboard');
      console.log('   - Order appears in seller\'s dashboard');
    } else {
      console.log('\n⚠️  Order was created but seller cannot see it');
    }

  } catch (error) {
    console.error('\n❌ ERROR OCCURRED:');
    console.error('Message:', error.message);
    
    if (error.response) {
      console.error('\nResponse Status:', error.response.status);
      console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
      
      if (error.response.data.details) {
        console.error('\nValidation Errors:');
        error.response.data.details.forEach(detail => {
          console.error(`   - ${detail.field}: ${detail.message}`);
        });
      }
    }
    
    console.error('\n💡 DIAGNOSIS:');
    if (error.response?.status === 400) {
      console.error('   This is a validation error.');
      console.error('   The data format sent by frontend doesn\'t match backend expectations.');
      console.error('   Check the validation errors above for details.');
    } else if (error.response?.status === 500) {
      console.error('   This is a server error.');
      console.error('   Validation passed but database operation failed.');
      console.error('   Check backend logs for more details.');
    }
  }
}

testPlaceOrder();
