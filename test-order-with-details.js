require('dotenv').config();
const axios = require('axios');

const API_URL = 'http://localhost:3001/api/v1';

async function testOrder() {
  try {
    // Login as buyer
    console.log('Logging in as buyer...');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    const token = loginRes.data.data.token;
    console.log('✅ Logged in\n');

    // Get products
    console.log('Fetching products...');
    const productsRes = await axios.get(`${API_URL}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const products = productsRes.data.data;
    console.log(`✅ Found ${products.length} products\n`);

    if (products.length === 0) {
      console.log('No products available');
      return;
    }

    const product = products[0];
    console.log('Using product:', {
      id: product.product_id,
      name: product.name,
      price: product.price,
      seller_user_id: product.seller_user_id
    });

    // Create order
    console.log('\nCreating order...');
    const orderData = {
      sellerId: product.seller_user_id,
      items: [{
        productId: product.product_id,
        quantity: 2,
        pricePerUnit: product.price
      }]
    };

    console.log('Order payload:', JSON.stringify(orderData, null, 2));

    const orderRes = await axios.post(`${API_URL}/orders`, orderData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('\n✅ Order created successfully!');
    console.log('Order:', JSON.stringify(orderRes.data, null, 2));

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Response:', JSON.stringify(error.response.data, null, 2));
      console.error('Headers:', error.response.headers);
    }
    if (error.request && !error.response) {
      console.error('No response received. Is the server running?');
    }
  }
}

testOrder();
