/**
 * Test to reproduce the validation error
 */

const axios = require('axios');

const API_BASE = 'http://localhost:3001/api/v1';

async function testValidation() {
  console.log('🧪 Testing Validation Error\n');

  try {
    // Login as buyer
    console.log('1️⃣ Logging in as buyer...');
    const loginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });

    const token = loginRes.data.data.token;
    console.log('✅ Logged in');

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
    console.log('\n📦 First product:');
    console.log('   Name:', product.name);
    console.log('   Product ID:', product.product_id, '(type:', typeof product.product_id + ')');
    console.log('   Seller User ID:', product.seller_user_id, '(type:', typeof product.seller_user_id + ')');
    console.log('   Price:', product.price, '(type:', typeof product.price + ')');

    // Test different payload formats
    console.log('\n3️⃣ Testing order creation with exact frontend payload...');
    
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

    console.log('\n📤 Sending payload:');
    console.log(JSON.stringify(orderPayload, null, 2));
    console.log('\n📊 Payload types:');
    console.log('   sellerId type:', typeof orderPayload.sellerId);
    console.log('   productId type:', typeof orderPayload.items[0].productId);
    console.log('   quantity type:', typeof orderPayload.items[0].quantity);
    console.log('   pricePerUnit type:', typeof orderPayload.items[0].pricePerUnit);

    try {
      const orderRes = await axios.post(`${API_BASE}/orders`, orderPayload, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('\n✅ Order created successfully!');
      console.log('Response:', JSON.stringify(orderRes.data, null, 2));

    } catch (orderError) {
      console.log('\n❌ Order creation FAILED!');
      console.log('Status:', orderError.response?.status);
      console.log('Error response:', JSON.stringify(orderError.response?.data, null, 2));
      
      if (orderError.response?.data?.errors) {
        console.log('\n📋 Validation errors:');
        orderError.response.data.errors.forEach(err => {
          console.log(`   - ${err.path?.join('.')}: ${err.message}`);
        });
      }
    }

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\n⚠️  Backend is not running!');
      console.error('   Start it with: npm run dev');
    }
  }
}

testValidation();
