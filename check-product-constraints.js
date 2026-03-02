const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkProductConstraints() {
  try {
    // Check if product 35 exists
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('product_id', 35)
      .single();

    console.log('Product 35:', product);
    if (productError) console.log('Product error:', productError);

    // Check inventory references
    const { data: inventory, error: invError } = await supabase
      .from('inventory')
      .select('*')
      .eq('product_id', 35);

    console.log('\nInventory records:', inventory);
    if (invError) console.log('Inventory error:', invError);

    // Check order_items references
    const { data: orderItems, error: orderError } = await supabase
      .from('order_items')
      .select('*')
      .eq('product_id', 35);

    console.log('\nOrder items:', orderItems);
    if (orderError) console.log('Order items error:', orderError);

    // Try to delete
    console.log('\n--- Attempting delete ---');
    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('product_id', 35);

    if (deleteError) {
      console.log('Delete error:', {
        message: deleteError.message,
        code: deleteError.code,
        details: deleteError.details,
        hint: deleteError.hint
      });
    } else {
      console.log('Delete successful!');
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

checkProductConstraints();
