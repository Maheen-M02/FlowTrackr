/**
 * Test script to verify authentication flow
 * This will test login and order creation
 */

const axios = require('axios');

const API_BASE = 'http://localhost:3001/api/v1';

async function testAuthFlow() {
  console.log('🧪 Testing Authentication Flow\n');

  try {
    // Step 1: Login as buyer
    console.log('1️⃣ Logging in as buyer...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });

    if (!loginResponse.data.success) {
      console.error('❌ Login failed:', loginResponse.data);
      return;
    }

    const { token, user } = loginResponse.data.data;
    console.log('✅ Login successful');
    console.log('   User ID:', user.userId);
    console.log('   Role:', user.role);
    console.log('   Token:', token.substring(0, 20) + '...\n');

    // Step 2: Get products
    console.log('2️⃣ Fetching products...');
    const productsResponse = await axios.get(`${API_BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const products = productsResponse.data.data;
    console.log(`✅ Found ${products.length} products`);
    
    if (products.length === 0) {
      console.log('⚠️  No products available\n');
      return;
    }

    const firstProduct = products[0];
    console.log('   First product:', firstProduct.name);
    console.log('   Product ID:', firstProduct.product_id);
    console.log('   Seller User ID:', firstProduct.seller_user_id);
    console.log('   Price:', firstProduct.price, '\n');

    // Step 3: Create order
    console.log('3️⃣ Creating order...');
    const orderData = {
      sellerId: firstProduct.seller_user_id,
      items: [
        {
          productId: firstProduct.product_id,
          quantity: 2,
          pricePerUnit: firstProduct.price
        }
      ]
    };

    console.log('   Order data:', JSON.stringify(orderData, null, 2));

    const orderResponse = await axios.post(`${API_BASE}/orders`, orderData, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!orderResponse.data.success) {
      console.error('❌ Order creation failed:', orderResponse.data);
      return;
    }

    const order = orderResponse.data.data;
    console.log('✅ Order created successfully!');
    console.log('   Order ID:', order.order_id);
    console.log('   Status:', order.status);
    console.log('   Total:', order.total_amount, '\n');

    // Step 4: Login as seller and check orders
    console.log('4️⃣ Logging in as seller...');
    const sellerLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });

    const sellerToken = sellerLoginResponse.data.data.token;
    console.log('✅ Seller login successful\n');

    console.log('5️⃣ Fetching seller orders...');
    const sellerOrdersResponse = await axios.get(`${API_BASE}/orders`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });

    const sellerOrders = sellerOrdersResponse.data.data;
    console.log(`✅ Seller has ${sellerOrders.length} orders`);
    
    if (sellerOrders.length > 0) {
      console.log('\n📦 Recent orders:');
      sellerOrders.slice(0, 3).forEach(order => {
        console.log(`   - Order #${order.order_id.substring(0, 8)}... | Status: ${order.status} | Total: $${order.total_amount}`);
      });
    }

    console.log('\n✅ ALL TESTS PASSED! Order flow is working correctly.');
    console.log('\n📝 INSTRUCTIONS FOR USER:');
    console.log('   1. Go to http://localhost:5173 (NOT 5174)');
    console.log('   2. Login with: buyer@test.com / Test123!@#');
    console.log('   3. Add products to cart and place order');
    console.log('   4. Logout and login as: seller@test.com / Test123!@#');
    console.log('   5. You should see the pending order\n');

  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data || error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n⚠️  Backend is not running!');
      console.error('   Start it with: npm run dev\n');
    } else if (error.response?.status === 401) {
      console.error('\n⚠️  Authentication error - token may be expired');
      console.error('   User needs to login again in the browser\n');
    }
  }
}

testAuthFlow();
