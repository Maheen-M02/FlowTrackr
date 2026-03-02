const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function findPendingOrders() {
  try {
    console.log('Finding PENDING orders...\n');

    const { data: orders, error } = await supabase
      .from('orders')
      .select('*')
      .eq('status', 'PENDING')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error:', error);
      return;
    }

    if (!orders || orders.length === 0) {
      console.log('❌ No PENDING orders found');
      console.log('\nLet\'s check all orders:');
      
      const { data: allOrders } = await supabase
        .from('orders')
        .select('order_id, status, buyer_id, seller_id, total_amount, created_at')
        .order('created_at', { ascending: false })
        .limit(10);

      if (allOrders && allOrders.length > 0) {
        console.log('\nRecent orders:');
        allOrders.forEach(order => {
          console.log(`- Order ${order.order_id}: ${order.status} (Amount: ${order.total_amount})`);
        });
      }
      return;
    }

    console.log(`✅ Found ${orders.length} PENDING order(s):\n`);
    orders.forEach(order => {
      console.log(`Order ID: ${order.order_id}`);
      console.log(`- Status: ${order.status}`);
      console.log(`- Buyer ID: ${order.buyer_id}`);
      console.log(`- Seller ID: ${order.seller_id}`);
      console.log(`- Total Amount: ${order.total_amount}`);
      console.log(`- Delivery Address: ${order.delivery_address || 'Not set'}`);
      console.log(`- Created: ${order.created_at}`);
      console.log();
    });

    console.log(`\nYou can test with: POST /api/v1/orders/${orders[0].order_id}/confirm`);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

findPendingOrders();
