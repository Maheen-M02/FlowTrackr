// Setup a complete test scenario for tracking feature

async function setupTrackingTest() {
  try {
    console.log('🚀 Setting up tracking test scenario...\n');
    
    // 1. Login as seller
    console.log('1️⃣ Logging in as seller...');
    const sellerLogin = await fetch('http://localhost:3001/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'seller@test.com', password: 'Test123!@#' })
    });
    const sellerData = await sellerLogin.json();
    const sellerToken = sellerData.data.token;
    console.log('   ✓ Seller logged in');
    
    // 2. Get seller's products
    console.log('\n2️⃣ Getting seller products...');
    const productsRes = await fetch('http://localhost:3001/api/v1/products', {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });
    const productsData = await productsRes.json();
    const products = productsData.data || [];
    console.log(`   ✓ Found ${products.length} products`);
    
    if (products.length === 0) {
      console.log('   ⚠️  No products found. Creating a test product...');
      const createRes = await fetch('http://localhost:3001/api/v1/products', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${sellerToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: 'Test Product for Tracking',
          description: 'Product to test order tracking feature',
          price: 99.99,
          category: 'Electronics'
        })
      });
      const newProduct = await createRes.json();
      products.push(newProduct.data);
      console.log(`   ✓ Created product ID: ${newProduct.data.product_id}`);
    }
    
    const testProduct = products[0];
    console.log(`   Using product: ${testProduct.name} (ID: ${testProduct.product_id})`);
    
    // 3. Login as buyer
    console.log('\n3️⃣ Logging in as buyer...');
    const buyerLogin = await fetch('http://localhost:3001/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@test.com', password: 'Test123!@#' })
    });
    const buyerData = await buyerLogin.json();
    const buyerToken = buyerData.data.token;
    console.log('   ✓ Buyer logged in');
    
    // 4. Create order as buyer
    console.log('\n4️⃣ Creating order as buyer...');
    const orderRes = await fetch('http://localhost:3001/api/v1/orders', {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${buyerToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sellerId: testProduct.seller_user_id,
        items: [{
          productId: testProduct.product_id,
          quantity: 2,
          pricePerUnit: testProduct.price
        }]
      })
    });
    const orderData = await orderRes.json();
    
    if (!orderData.success) {
      console.log('   ❌ Failed to create order:', orderData.error);
      return;
    }
    
    const orderId = orderData.data.order_id;
    console.log(`   ✓ Order created: #${orderId}`);
    
    // 5. Confirm order as seller
    console.log('\n5️⃣ Confirming order as seller...');
    const confirmRes = await fetch(`http://localhost:3001/api/v1/orders/${orderId}/confirm`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${sellerToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        pickupAddress: '123 Seller Street, City',
        dropAddress: '456 Buyer Avenue, Town'
      })
    });
    const confirmData = await confirmRes.json();
    
    if (!confirmData.success) {
      console.log('   ❌ Failed to confirm order:', confirmData.error);
      return;
    }
    
    console.log(`   ✓ Order confirmed, shipment created: #${confirmData.data.shipment_id}`);
    const shipmentId = confirmData.data.shipment_id;
    
    // 6. Login as driver
    console.log('\n6️⃣ Logging in as driver...');
    const driverLogin = await fetch('http://localhost:3001/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'driver@test.com', password: 'Test123!@#' })
    });
    const driverData = await driverLogin.json();
    const driverToken = driverData.data.token;
    console.log('   ✓ Driver logged in');
    
    // 7. Start trip as driver
    console.log('\n7️⃣ Starting trip as driver...');
    const startTripRes = await fetch(`http://localhost:3001/api/v1/shipments/${shipmentId}/start-trip`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${driverToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        currentLat: 40.7128,
        currentLng: -74.0060
      })
    });
    const startTripData = await startTripRes.json();
    
    if (!startTripData.success) {
      console.log('   ❌ Failed to start trip:', startTripData.error);
      return;
    }
    
    console.log('   ✓ Trip started successfully');
    
    // 8. Verify tracking data
    console.log('\n8️⃣ Verifying tracking data...');
    const shipmentRes = await fetch(`http://localhost:3001/api/v1/shipments/${shipmentId}`, {
      headers: { 'Authorization': `Bearer ${buyerToken}` }
    });
    const shipmentData = await shipmentRes.json();
    
    console.log('\n📍 Shipment Details:');
    console.log(JSON.stringify(shipmentData.data, null, 2));
    
    console.log('\n✅ SETUP COMPLETE!');
    console.log('\n📋 Test Instructions:');
    console.log('1. Open browser and login as buyer (buyer@test.com / Test123!@#)');
    console.log(`2. Look for Order #${orderId} in Recent Orders`);
    console.log('3. Click the "Track Order" button');
    console.log('4. You should see the tracking modal with location and driver info');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
  }
}

setupTrackingTest();
