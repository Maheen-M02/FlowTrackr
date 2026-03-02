// Create a complete trackable order for testing

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createTrackableOrder() {
  try {
    console.log('🚀 Creating trackable order for testing...\n');
    
    // Get user IDs
    const { data: users, error: usersError } = await supabase
      .from('app_users')
      .select('user_id, email, role')
      .in('email', ['buyer@test.com', 'seller@test.com', 'driver@test.com']);
    
    if (usersError || !users || users.length === 0) {
      console.error('❌ Error fetching users:', usersError);
      console.log('Make sure test users exist in the database');
      return;
    }
    
    const buyer = users.find(u => u.role === 'BUYER');
    const seller = users.find(u => u.role === 'SELLER');
    const driver = users.find(u => u.role === 'DRIVER');
    
    if (!buyer || !seller || !driver) {
      console.error('❌ Missing required users');
      console.log('Found users:', users);
      return;
    }
    
    console.log('✓ Found users:');
    console.log(`  Buyer: ${buyer.user_id}`);
    console.log(`  Seller: ${seller.user_id}`);
    console.log(`  Driver: ${driver.user_id}`);
    
    // Get a product from seller
    const { data: products } = await supabase
      .from('products')
      .select('*')
      .eq('seller_user_id', seller.user_id)
      .limit(1);
    
    if (!products || products.length === 0) {
      console.log('\n⚠️  No products found, creating one...');
      const { data: newProduct } = await supabase
        .from('products')
        .insert({
          seller_user_id: seller.user_id,
          name: 'Trackable Test Product',
          description: 'Product for testing order tracking',
          price: 149.99,
          category: 'Test'
        })
        .select()
        .single();
      products[0] = newProduct;
    }
    
    const product = products[0];
    console.log(`\n✓ Using product: ${product.name} (ID: ${product.product_id})`);
    
    // Create order
    const totalAmount = product.price * 2;
    const { data: order } = await supabase
      .from('orders')
      .insert({
        buyer_user_id: buyer.user_id,
        seller_user_id: seller.user_id,
        total_amount: totalAmount,
        status: 'PENDING'
      })
      .select()
      .single();
    
    console.log(`\n✓ Created order #${order.order_id}`);
    
    // Create order items
    await supabase
      .from('order_items')
      .insert({
        order_id: order.order_id,
        product_id: product.product_id,
        quantity: 2,
        price_per_unit: product.price
      });
    
    console.log('✓ Added order items');
    
    // Get driver ID
    const { data: driverRecord } = await supabase
      .from('drivers')
      .select('driver_id')
      .eq('user_id', driver.user_id)
      .single();
    
    // Confirm order and create shipment
    await supabase
      .from('orders')
      .update({ status: 'CONFIRMED' })
      .eq('order_id', order.order_id);
    
    const { data: shipment } = await supabase
      .from('shipments')
      .insert({
        order_id: order.order_id,
        driver_id: driverRecord.driver_id,
        pickup_address: '123 Seller Street, Downtown, City 12345',
        drop_address: '456 Buyer Avenue, Uptown, City 67890',
        pickup_lat: 40.7128,
        pickup_lng: -74.0060,
        drop_lat: 40.7589,
        drop_lng: -73.9851,
        status: 'CREATED'
      })
      .select()
      .single();
    
    console.log(`✓ Created shipment #${shipment.shipment_id}`);
    
    // Start the trip
    await supabase
      .from('shipments')
      .update({ 
        status: 'IN_TRANSIT',
        actual_pickup_time: new Date().toISOString()
      })
      .eq('shipment_id', shipment.shipment_id);
    
    console.log('✓ Started trip (status: IN_TRANSIT)');
    
    console.log('\n✅ SETUP COMPLETE!\n');
    console.log('📋 Test Instructions:');
    console.log('1. Open browser: http://localhost:5173');
    console.log('2. Login as buyer:');
    console.log('   Email: buyer@test.com');
    console.log('   Password: Test123!@#');
    console.log(`3. Look for Order #${order.order_id} in Recent Orders`);
    console.log('4. Click the "Track Order" button (blue button with location icon)');
    console.log('5. You should see the tracking modal with:');
    console.log('   - Animated location pin');
    console.log('   - Delivery address and coordinates');
    console.log('   - "Driver is on the way" status');
    console.log('   - Driver information');
    console.log('   - "Open in Google Maps" button');
    console.log('\n🎉 The map/tracking modal should now be visible!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  }
}

createTrackableOrder();
