/**
 * Simple check to see what status values work
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkStatus() {
  console.log('🔍 Checking what status values are allowed\n');

  try {
    // Try to query existing orders to see what status values are in use
    const { data: orders, error } = await supabase
      .from('orders')
      .select('status')
      .limit(10);

    if (error) {
      console.log('❌ Error querying orders:', error.message);
    } else {
      console.log('✅ Found', orders.length, 'orders');
      const statuses = [...new Set(orders.map(o => o.status))];
      console.log('📋 Status values in use:', statuses);
    }

    // Try to insert a test order with PENDING status
    console.log('\n🧪 Testing PENDING status...');
    const testOrder = {
      buyer_id: '69ade65a-2943-48d6-8497-61cb112471a1',
      seller_id: '0cc2d486-fcc8-4f92-ae83-eeada1d04a3a',
      status: 'PENDING',
      total_amount: 100
    };

    const { data: insertData, error: insertError } = await supabase
      .from('orders')
      .insert(testOrder)
      .select()
      .single();

    if (insertError) {
      console.log('❌ PENDING status failed:', insertError.message);
      console.log('   Error details:', insertError);
      
      // Try other common status values
      console.log('\n🧪 Testing other status values...');
      const statusesToTry = ['pending', 'Pending', 'CREATED', 'NEW'];
      
      for (const status of statusesToTry) {
        const { error: testError } = await supabase
          .from('orders')
          .insert({ ...testOrder, status })
          .select()
          .single();
        
        if (!testError) {
          console.log(`✅ "${status}" works!`);
          // Delete the test order
          await supabase.from('orders').delete().eq('status', status).eq('total_amount', 100);
          break;
        } else {
          console.log(`❌ "${status}" failed:`, testError.message);
        }
      }
    } else {
      console.log('✅ PENDING status works!');
      console.log('   Created order:', insertData.order_id);
      // Clean up
      await supabase.from('orders').delete().eq('order_id', insertData.order_id);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkStatus();
