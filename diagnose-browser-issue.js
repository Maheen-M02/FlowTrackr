/**
 * Diagnose why browser order creation might be failing
 */

const axios = require('axios');

const API_BASE = 'http://localhost:3001/api/v1';
const FRONTEND_URL = 'http://localhost:5173';

async function diagnose() {
  console.log('🔍 Diagnosing Browser Order Creation Issue\n');
  console.log('=' .repeat(60));

  // Check 1: Backend is running
  console.log('\n1️⃣ Checking if backend is running...');
  try {
    const response = await axios.get(`${API_BASE}/health`).catch(() => null);
    if (response) {
      console.log('   ✅ Backend is running on port 3001');
    } else {
      console.log('   ❌ Backend is NOT running!');
      console.log('   💡 Start it with: npm run dev');
      return;
    }
  } catch (error) {
    console.log('   ❌ Backend is NOT running!');
    console.log('   💡 Start it with: npm run dev');
    return;
  }

  // Check 2: CORS configuration
  console.log('\n2️⃣ Checking CORS configuration...');
  const corsOrigin = process.env.CORS_ORIGIN || '';
  console.log(`   CORS_ORIGIN: ${corsOrigin}`);
  if (corsOrigin.includes('5173') || corsOrigin.includes('5174')) {
    console.log('   ✅ CORS includes frontend ports');
  } else {
    console.log('   ⚠️  CORS might not include frontend port');
    console.log('   💡 Add to .env: CORS_ORIGIN=http://localhost:5173,http://localhost:5174');
  }

  // Check 3: Login and get token
  console.log('\n3️⃣ Testing buyer login...');
  let token, buyerId;
  try {
    const loginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    token = loginRes.data.data.token;
    buyerId = loginRes.data.data.user.userId;
    console.log('   ✅ Login successful');
    console.log(`   Buyer ID: ${buyerId}`);
  } catch (error) {
    console.log('   ❌ Login failed!');
    console.log(`   Error: ${error.response?.data?.error || error.message}`);
    return;
  }

  // Check 4: Get products
  console.log('\n4️⃣ Testing products API...');
  let products = [];
  try {
    const productsRes = await axios.get(`${API_BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    products = productsRes.data.data;
    console.log(`   ✅ Found ${products.length} products`);
    if (products.length > 0) {
      const product = products[0];
      console.log(`   First product: ${product.name}`);
      console.log(`   - ID: ${product.product_id} (type: ${typeof product.product_id})`);
      console.log(`   - Seller User ID: ${product.seller_user_id}`);
      console.log(`   - Price: $${product.price}`);
    }
  } catch (error) {
    console.log('   ❌ Products API failed!');
    console.log(`   Error: ${error.response?.data?.error || error.message}`);
    return;
  }

  // Check 5: Test order creation (exactly as frontend does)
  console.log('\n5️⃣ Testing order creation (as frontend)...');
  if (products.length === 0) {
    console.log('   ⚠️  No products available to test');
    return;
  }

  const product = products[0];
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
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('   ✅ Order created successfully!');
    console.log(`   Order ID: ${orderRes.data.data.order_id}`);
  } catch (error) {
    console.log('   ❌ Order creation FAILED!');
    console.log(`   Status: ${error.response?.status}`);
    console.log(`   Error: ${JSON.stringify(error.response?.data, null, 2)}`);
    
    if (error.response?.data?.error?.includes('uuid')) {
      console.log('\n   💡 UUID ERROR DETECTED!');
      console.log('   This means the RPC functions need to be updated.');
      console.log('   Run this SQL in Supabase SQL Editor:');
      console.log('   (Copy from FIX_INVENTORY_RPC_NOW.md)');
    }
    
    if (error.response?.data?.error?.includes('row-level security')) {
      console.log('\n   💡 RLS ERROR DETECTED!');
      console.log('   Run this SQL in Supabase:');
      console.log('   ALTER TABLE orders DISABLE ROW LEVEL SECURITY;');
      console.log('   ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;');
    }
    
    return;
  }

  // Check 6: Verify seller can see orders
  console.log('\n6️⃣ Testing seller orders API...');
  try {
    const sellerLoginRes = await axios.post(`${API_BASE}/auth/login`, {
      email: 'seller@test.com',
      password: 'Test123!@#'
    });
    const sellerToken = sellerLoginRes.data.data.token;
    
    const sellerOrdersRes = await axios.get(`${API_BASE}/orders`, {
      headers: { Authorization: `Bearer ${sellerToken}` }
    });
    
    const sellerOrders = sellerOrdersRes.data.data;
    console.log(`   ✅ Seller has ${sellerOrders.length} orders`);
    
    const pendingOrders = sellerOrders.filter(o => o.status === 'PENDING');
    console.log(`   📦 ${pendingOrders.length} pending orders`);
    
    if (pendingOrders.length > 0) {
      console.log('\n   Recent pending orders:');
      pendingOrders.slice(0, 3).forEach(order => {
        console.log(`   - Order #${order.order_id} | Total: $${order.total_amount}`);
      });
    }
  } catch (error) {
    console.log('   ❌ Seller orders API failed!');
    console.log(`   Error: ${error.response?.data?.error || error.message}`);
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('\n✅ DIAGNOSIS COMPLETE\n');
  console.log('If all checks passed above, the issue is likely:');
  console.log('1. Browser cache - Do a HARD REFRESH (Ctrl+Shift+R or Cmd+Shift+R)');
  console.log('2. Frontend not running - Check http://localhost:5173');
  console.log('3. Old frontend code - Rebuild frontend: cd frontend && npm run build');
  console.log('\nIf order creation failed above:');
  console.log('1. Check the error message for clues');
  console.log('2. Run the SQL migration from FIX_INVENTORY_RPC_NOW.md');
  console.log('3. Restart the backend: npm run dev');
}

diagnose();
