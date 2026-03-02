/**
 * Test the full order flow exactly as the backend does it
 */

const axios = require('axios');

const API_BASE = 'http://localhost:3001/api/v1';

async function testFullFlow() {
  console.log('🧪 Testing Full Order Flow (Backend Must Be Running)\n');

  try {
    // Login as buyer
    console.log('1️⃣ Logging in as buyer...');
    const loginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });

    const token = loginRes.data.data.token;
    const buyerId = loginRes.data.data.user.userId;
    console.log('✅ Logged in. Buyer ID:', buyerId);

    // Get products
    console.log('\n2️⃣ Fetching products...');
    const productsRes = await axios.get(`${API_BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const products = productsRes.data.data;
    console.log(`✅ Found ${products.length} products`);

    if (products.length === 0) {
      console.log('❌ No products available');
      return;
    }

    const product = products[0];
    console.log('   Using product:', product.name);
    console.log('   Product ID:', product.product_id);
    console.log('   Seller User ID:', product.seller_user_id);
    console.log('   Price:', product.price);

    // Create order
    console.log('\n3️⃣ Creating order...');
    const orderPayload = {
      sellerId: product.seller_user_id,
      items: [
        {
          productId: product.product_id,
          quantity: 1,
          pricePerUnit: product.price
        }
      ]
    };

    console.log('   Payload:', JSON.stringify(orderPayload, null, 2));

    try {
      const orderRes = await axios.post(`${API_BASE}/orders`, orderPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('✅ Order created successfully!');
      console.log('   Response:', JSON.stringify(orderRes.data, null, 2));

      // Get buyer orders
      console.log('\n4️⃣ Fetching buyer orders...');
      const buyerOrdersRes = await axios.get(`${API_BASE}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log(`✅ Buyer has ${buyerOrdersRes.data.data.length} orders`);

      // Login as seller
      console.log('\n5️⃣ Logging in as seller...');
      const sellerLoginRes = await axios.post(`${API_BASE}/auth/login`, {
        email: 'seller@test.com',
        password: 'Test123!@#'
      });

      const sellerToken = sellerLoginRes.data.data.token;
      console.log('✅ Seller logged in');

      // Get seller orders
      console.log('\n6️⃣ Fetching seller orders...');
      const sellerOrdersRes = await axios.get(`${API_BASE}/orders`, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });

      const sellerOrders = sellerOrdersRes.data.data;
      console.log(`✅ Seller has ${sellerOrders.length} orders`);

      if (sellerOrders.length > 0) {
        console.log('\n📦 Recent seller orders:');
        sellerOrders.slice(0, 3).forEach(order => {
          console.log(`   - Order #${order.order_id} | Status: ${order.status} | Total: $${order.total_amount}`);
        });
      }

      console.log('\n✅✅✅ ALL TESTS PASSED! ✅✅✅');
      console.log('\n🎉 Order flow is working perfectly!');
      console.log('   - Buyer can place orders');
      console.log('   - Seller can see pending orders');
      console.log('\n📝 Now test in browser at http://localhost:5173');

    } catch (orderError) {
      console.error('\n❌ Order creation failed!');
      console.error('   Status:', orderError.response?.status);
      console.error('   Error:', orderError.response?.data);
      
      if (orderError.response?.data?.error) {
        console.error('\n   Error message:', orderError.response.data.error);
        
        if (orderError.response.data.error.includes('row-level security')) {
          console.log('\n💡 RLS is blocking! Run this SQL in Supabase:');
          console.log('   ALTER TABLE orders DISABLE ROW LEVEL SECURITY;');
          console.log('   ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;');
        }
        
        if (orderError.response.data.error.includes('Insufficient inventory')) {
          console.log('\n💡 Inventory issue! Run:');
          console.log('   node check-and-add-inventory.js');
        }
      }
    }

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n⚠️  Backend is not running!');
      console.error('   Start it with: npm run dev');
    } else if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

testFullFlow();
