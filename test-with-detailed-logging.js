/**
 * Test order creation with detailed step-by-step logging
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testWithLogging() {
  console.log('🔍 Testing Order Creation with Detailed Logging\n');

  const buyerId = '69ade65a-2943-48d6-8497-61cb112471a1';
  const sellerId = '0cc2d486-fcc8-4f92-ae83-eeada1d04a3a';
  const productId = 30;
  const quantity = 1;
  const pricePerUnit = 28;

  try {
    // Step 1: Check inventory
    console.log('1️⃣ Checking inventory availability...');
    const { data: inventoryData, error: inventoryError } = await supabase
      .from('inventory')
      .select('*')
      .eq('product_id', productId)
      .single();

    if (inventoryError) {
      console.error('   ❌ Inventory check failed:', inventoryError.message);
      console.error('   Error code:', inventoryError.code);
      console.error('   Full error:', JSON.stringify(inventoryError, null, 2));
      
      if (inventoryError.code === 'PGRST116') {
        console.log('\n   💡 No inventory record found for product', productId);
        console.log('   Run: node check-and-add-inventory.js');
      }
      return;
    }

    console.log('   ✅ Inventory found:', inventoryData);
    console.log('   Available quantity:', inventoryData.available_quantity);
    console.log('   Reserved quantity:', inventoryData.reserved_quantity);

    if (inventoryData.available_quantity < quantity) {
      console.error('   ❌ Insufficient inventory!');
      console.error(`   Need: ${quantity}, Available: ${inventoryData.available_quantity}`);
      return;
    }

    // Step 2: Create order
    console.log('\n2️⃣ Creating order...');
    const totalAmount = quantity * pricePerUnit;
    
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        buyer_id: buyerId,
        seller_id: sellerId,
        status: 'PENDING',
        total_amount: totalAmount,
      })
      .select()
      .single();

    if (orderError) {
      console.error('   ❌ Order creation failed:', orderError.message);
      console.error('   Error code:', orderError.code);
      console.error('   Error hint:', orderError.hint);
      console.error('   Error details:', orderError.details);
      console.error('   Full error:', JSON.stringify(orderError, null, 2));
      
      if (orderError.message.includes('row-level security')) {
        console.log('\n   💡 RLS is blocking! Run in Supabase SQL Editor:');
        console.log('   ALTER TABLE orders DISABLE ROW LEVEL SECURITY;');
      }
      
      if (orderError.message.includes('foreign key')) {
        console.log('\n   💡 Foreign key constraint violation!');
        console.log('   Check that buyer_id and seller_id exist in app_users table');
      }
      
      return;
    }

    console.log('   ✅ Order created:', orderData);
    const orderId = orderData.order_id;

    // Step 3: Create order item
    console.log('\n3️⃣ Creating order item...');
    const { data: itemData, error: itemError } = await supabase
      .from('order_items')
      .insert({
        order_id: orderId,
        product_id: productId,
        quantity: quantity,
        price_per_unit: pricePerUnit,
      })
      .select()
      .single();

    if (itemError) {
      console.error('   ❌ Order item creation failed:', itemError.message);
      console.error('   Error code:', itemError.code);
      console.error('   Full error:', JSON.stringify(itemError, null, 2));
      return;
    }

    console.log('   ✅ Order item created:', itemData);

    // Step 4: Reserve inventory
    console.log('\n4️⃣ Reserving inventory...');
    const newAvailable = inventoryData.available_quantity - quantity;
    const newReserved = inventoryData.reserved_quantity + quantity;

    const { data: updatedInventory, error: updateError } = await supabase
      .from('inventory')
      .update({
        available_quantity: newAvailable,
        reserved_quantity: newReserved,
      })
      .eq('product_id', productId)
      .select()
      .single();

    if (updateError) {
      console.error('   ❌ Inventory update failed:', updateError.message);
      console.error('   Full error:', JSON.stringify(updateError, null, 2));
      return;
    }

    console.log('   ✅ Inventory reserved:', updatedInventory);

    console.log('\n✅✅✅ SUCCESS! ✅✅✅');
    console.log('   Order ID:', orderId);
    console.log('   Total Amount: $', totalAmount);
    console.log('   Status: PENDING');
    console.log('\n   The issue is NOT with the database!');
    console.log('   The problem must be in the backend code logic.');
    console.log('\n💡 NEXT STEP: Check backend logs when running npm run dev');

  } catch (error) {
    console.error('\n❌ Unexpected error:', error.message);
    console.error('   Stack:', error.stack);
  }
}

testWithLogging();
