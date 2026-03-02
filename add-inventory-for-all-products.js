/**
 * Add inventory for all products that don't have inventory
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function addInventory() {
  console.log('🔍 Adding inventory for all products\n');

  try {
    // Get all products
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('product_id, name');

    if (productsError) {
      console.log('❌ Error fetching products:', productsError.message);
      return;
    }

    console.log(`✅ Found ${products.length} products\n`);

    // Get existing inventory
    const { data: existingInventory, error: inventoryError } = await supabase
      .from('inventory')
      .select('product_id');

    if (inventoryError) {
      console.log('❌ Error fetching inventory:', inventoryError.message);
      return;
    }

    const existingProductIds = new Set(existingInventory.map(i => i.product_id));
    console.log(`📦 ${existingInventory.length} products already have inventory\n`);

    // Find products without inventory
    const productsWithoutInventory = products.filter(p => !existingProductIds.has(p.product_id));

    if (productsWithoutInventory.length === 0) {
      console.log('✅ All products already have inventory!');
      
      // Update all inventory to have at least 100 units
      console.log('\n🔄 Ensuring all products have at least 100 units...');
      const { error: updateError } = await supabase
        .from('inventory')
        .update({ 
          available_qty: 100,
          reserved_qty: 0
        })
        .lt('available_qty', 100);

      if (updateError) {
        console.log('❌ Error updating inventory:', updateError.message);
      } else {
        console.log('✅ Updated inventory for products with low stock');
      }
      
      return;
    }

    console.log(`⚠️  ${productsWithoutInventory.length} products need inventory:\n`);
    productsWithoutInventory.forEach(p => {
      console.log(`   - Product ${p.product_id}: ${p.name}`);
    });

    // Add inventory for products that don't have it
    console.log('\n📝 Adding inventory...');
    const inventoryToAdd = productsWithoutInventory.map(p => ({
      product_id: p.product_id,
      available_qty: 100,
      reserved_qty: 0
    }));

    const { data: insertedInventory, error: insertError } = await supabase
      .from('inventory')
      .insert(inventoryToAdd)
      .select();

    if (insertError) {
      console.log('❌ Error adding inventory:', insertError.message);
      console.log('   Details:', insertError);
    } else {
      console.log(`✅ Added inventory for ${insertedInventory.length} products`);
      console.log('   Each product now has 100 units available');
    }

    // Verify all products now have inventory
    const { data: finalInventory, error: finalError } = await supabase
      .from('inventory')
      .select('product_id, available_qty, reserved_qty');

    if (!finalError) {
      console.log(`\n📊 Final inventory status:`);
      console.log(`   Total products with inventory: ${finalInventory.length}`);
      const totalAvailable = finalInventory.reduce((sum, i) => sum + i.available_qty, 0);
      console.log(`   Total available units: ${totalAvailable}`);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

addInventory();
