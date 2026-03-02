// Use native fetch in Node.js 18+

async function checkTracking() {
  try {
    // Login as buyer first
    const loginRes = await fetch('http://localhost:3001/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@test.com', password: 'Test123!@#' })
    });
    
    const loginData = await loginRes.json();
    console.log('✓ Login successful:', loginData.data.user.email);
    const token = loginData.data.token;
    
    // Get buyer's orders
    const ordersRes = await fetch('http://localhost:3001/api/v1/orders/my-orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const ordersData = await ordersRes.json();
    console.log('\n📦 Buyer Orders:');
    console.log(JSON.stringify(ordersData.data, null, 2));
    
    // Check if any orders have shipments
    let foundShipment = false;
    for (const order of ordersData.data || []) {
      console.log(`\n🔍 Order #${order.order_id} - Status: ${order.status}`);
      
      if (order.status === 'CONFIRMED' || order.status === 'COMPLETED') {
        console.log(`  Checking shipment for order ${order.order_id}...`);
        
        try {
          const shipmentRes = await fetch(`http://localhost:3001/api/v1/orders/${order.order_id}/shipment`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          const shipmentData = await shipmentRes.json();
          console.log('  Shipment response:', JSON.stringify(shipmentData, null, 2));
          
          if (shipmentData.data && shipmentData.data.shipment_id) {
            foundShipment = true;
            console.log(`  ✓ Found shipment ID: ${shipmentData.data.shipment_id}`);
            
            // Get full shipment details
            const detailsRes = await fetch(`http://localhost:3001/api/v1/shipments/${shipmentData.data.shipment_id}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            const detailsData = await detailsRes.json();
            console.log('\n  📍 Full shipment details:');
            console.log(JSON.stringify(detailsData, null, 2));
            
            // Check if location data exists
            if (detailsData.data) {
              const s = detailsData.data;
              console.log('\n  🗺️  Location Data:');
              console.log(`    Pickup: ${s.pickup_address || 'N/A'}`);
              console.log(`    Pickup Coords: ${s.pickup_lat}, ${s.pickup_lng}`);
              console.log(`    Drop: ${s.drop_address || 'N/A'}`);
              console.log(`    Drop Coords: ${s.drop_lat}, ${s.drop_lng}`);
              console.log(`    Status: ${s.status}`);
              console.log(`    Driver: ${s.driver_name || 'N/A'}`);
              console.log(`    Vehicle: ${s.vehicle_number || 'N/A'}`);
            }
          } else {
            console.log('  ⚠️  No shipment found for this order');
          }
        } catch (err) {
          console.log('  ❌ Error getting shipment:', err.message);
        }
      } else {
        console.log(`  ⏭️  Skipping - order status is ${order.status}`);
      }
    }
    
    if (!foundShipment) {
      console.log('\n⚠️  No confirmed orders with shipments found!');
      console.log('To test tracking:');
      console.log('1. Login as seller and confirm an order');
      console.log('2. Login as driver and start the trip');
      console.log('3. Then the Track Order button will appear for buyer');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
  }
}

checkTracking();
