/**
 * Debug order creation to see exact error
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function debugOrderCreation() {
  console.log('🔍 Debugging Order Creation\n');

  const buyerId = '69ade65a-2943-48d6-8497-61cb112471a1'; // From your JWT
  const sellerId = '0cc2d486-fcc8-4f92-ae83-eeada1d04a3a'; // From products
  const productId = 30;

  try {
    // Step 1: Check RLS status
    console.log('1️⃣ Checking RLS status...');
    const { data: rlsStatus, error: rlsError } = await supabase.rpc('execute_sql', {
      query: `
        SELECT tablename, rowsecurity 
        FROM pg_tables 
        WHERE tablename IN ('orders', 'order_items') 
          AND schemaname = 'public';
      `
    });

    if (rlsError) {
      console.log('   ⚠️  Could not check RLS (execute_sql may be broken)');
    } else {
      console.log('   RLS Status:', rlsStatus);
    }

    // Step 2: Try direct insert into orders
    console.log('\n2️⃣ Attempting direct insert into orders table...');
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        buyer_id: buyerId,
        seller_id: sellerId,
        status: 'PENDING',
        total_amount: 56.00,
      })
      .select()
      .single();

    if (orderError) {
      console.error('   ❌ Order insert failed:', orderError);
      console.error('   Error details:', JSON.stringify(orderError, null, 2));
      
      // Check if it's RLS
      if (orderError.message.includes('row-level security')) {
        console.log('\n   💡 RLS is still enabled! Run this SQL:');
        console.log('   ALTER TABLE orders DISABLE ROW LEVEL SECURITY;');
      }
      
      // Check if it's a constraint
      if (orderError.message.includes('violates')) {
        console.log('\n   💡 Constraint violation. Checking constraints...');
        
        const { data: constraints } = await supabase.rpc('execute_sql', {
          query: `
            SELECT conname, contype, pg_get_constraintdef(oid) as definition
            FROM pg_constraint
            WHERE conrelid = 'orders'::regclass;
          `
        });
        
        if (constraints) {
          console.log('   Constraints on orders table:', constraints);
        }
      }
      
      return;
    }

    console.log('   ✅ Order created:', orderData);
    const orderId = orderData.order_id;

    // Step 3: Try insert into order_items
    console.log('\n3️⃣ Attempting insert into order_items...');
    const { data: itemData, error: itemError } = await supabase
      .from('order_items')
      .insert({
        order_id: orderId,
        product_id: productId,
        quantity: 2,
        price_per_unit: 28.00,
      })
      .select()
      .single();

    if (itemError) {
      console.error('   ❌ Order item insert failed:', itemError);
      console.error('   Error details:', JSON.stringify(itemError, null, 2));
      return;
    }

    console.log('   ✅ Order item created:', itemData);

    console.log('\n✅ SUCCESS! Order creation works.');
    console.log('   Order ID:', orderId);
    console.log('\n   The backend code should work now.');

  } catch (error) {
    console.error('\n❌ Unexpected error:', error.message);
    console.error('   Stack:', error.stack);
  }
}

debugOrderCreation();
