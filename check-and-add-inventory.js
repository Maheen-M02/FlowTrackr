require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkAndAddInventory() {
  console.log('🔍 Checking inventory status...\n');

  // Get all products
  const { data: products, error: prodError } = await client
    .from('products')
    .select('product_id, name, price')
    .order('product_id');

  if (prodError) {
    console.error('Error fetching products:', prodError);
    return;
  }

  console.log(`Found ${products.length} products\n`);

  // Check inventory for each product
  for (const product of products) {
    const { data: inventory, error: invError } = await client
      .from('inventory')
      .select('*')
      .eq('product_id', product.product_id)
      .single();

    if (invError && invError.code !== 'PGRST116') {
      console.error(`Error checking inventory for product ${product.product_id}:`, invError);
      continue;
    }

    if (!inventory) {
      console.log(`❌ Product ${product.product_id} (${product.name}): NO INVENTORY`);
      
      // Add inventory
      const { error: insertError } = await client
        .from('inventory')
        .insert({
          product_id: product.product_id,
          available_qty: 100,
          reserved_qty: 0
        });

      if (insertError) {
        console.error(`   Failed to add inventory:`, insertError);
      } else {
        console.log(`   ✅ Added 100 units of inventory`);
      }
    } else {
      const status = inventory.available_qty > 0 ? '✅' : '⚠️';
      console.log(`${status} Product ${product.product_id} (${product.name}): Available=${inventory.available_qty}, Reserved=${inventory.reserved_qty}`);
      
      // If available is 0, update it
      if (inventory.available_qty === 0) {
        const { error: updateError } = await client
          .from('inventory')
          .update({ available_qty: 100 })
          .eq('product_id', product.product_id);

        if (updateError) {
          console.error(`   Failed to update inventory:`, updateError);
        } else {
          console.log(`   ✅ Updated to 100 units`);
        }
      }
    }
  }

  console.log('\n✅ Inventory check complete!');
}

checkAndAddInventory();
