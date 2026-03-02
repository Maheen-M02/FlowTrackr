const axios = require('axios');
require('dotenv').config();

const API_BASE = 'http://localhost:3001/api/v1';

async function testCreateOrder() {
  console.log('🧪 Testing Order Creation Directly\n');

  try {
    // Login as buyer
    console.log('1️⃣ Logging in as buyer...');
    const loginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    const token = loginRes.data.data.token;
    console.log('✅ Logged in\n');

    // Get products to find seller_user_id
    console.log('2️⃣ Getting products...');
    const productsRes = await axios.get(`${API_BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const products = productsRes.data.data;
    console.log(`✅ Found ${products.length} products`);
    
    if (products.length > 0) {
      const product = products[0];
      console.log('\nFirst product:');
      console.log('  product_id:', product.product_id);
      console.log('  seller_id:', product.seller_id);
      console.log('  seller_user_id:', product.seller_user_id);
      console.log('  name:', product.name);
      console.log('  price:', product.price);
    }

    // Try to create order
    console.log('\n3️⃣ Creating order...');
    const orderData = {
      sellerId: products[0]?.seller_user_id || '0cc2d486-fcc8-4f92-ae83-eeada1d04a3a',
      items: [
        {
          productId: products[0]?.product_id || 30,
          quantity: 2,
          pricePerUnit: products[0]?.price || 28
        }
      ]
    };

    console.log('Order data:', JSON.stringify(orderData, null, 2));

    const orderRes = await axios.post(`${API_BASE}/orders`, orderData, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('\n✅ Order created successfully!');
    console.log('Order:', JSON.stringify(orderRes.data, null, 2));

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testCreateOrder();
