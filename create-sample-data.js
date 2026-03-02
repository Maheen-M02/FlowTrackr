const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function createSampleData() {
  console.log(' Creating sample products and inventory...\n');

  try {
    // Get user IDs
    const { data: users } = await supabase.from('app_users').select('user_id, name, role');
    const seller = users.find(u => u.role === 'SELLER');
    const buyer = users.find(u => u.role === 'BUYER');

    if (!seller || !buyer) {
      console.log(' Users not found. Run: node create-users-automated.js');
      return;
    }

    console.log(` Found seller: ${seller.name} (${seller.user_id})`);
    console.log(` Found buyer: ${buyer.name} (${buyer.user_id})\n`);

    // Create products
    const products = [
      { name: 'Laptop Computer', description: 'High-performance laptop for business', price: 1200.00, stock: 50 },
      { name: 'Office Chair', description: 'Ergonomic office chair', price: 250.00, stock: 100 },
      { name: 'Desk Lamp', description: 'LED desk lamp with adjustable brightness', price: 45.00, stock: 200 },
      { name: 'Wireless Mouse', description: 'Bluetooth wireless mouse', price: 25.00, stock: 150 },
      { name: 'Keyboard', description: 'Mechanical keyboard with RGB lighting', price: 85.00, stock: 80 }
    ];

    console.log(' Creating products...');
    const createdProducts = [];

    for (const product of products) {
      const { data, error } = await supabase
        .from('products')
        .insert({
          seller_id: seller.user_id,
          name: product.name,
          description: product.description,
          price: product.price
        })
        .select()
        .single();

      if (error) {
        console.log(`   Failed to create ${product.name}: ${error.message}`);
        continue;
      }

      console.log(`   Created: ${product.name} ($${product.price})`);

      // Create inventory
      const { error: invError } = await supabase
        .from('inventory')
        .insert({
          product_id: data.product_id,
          available_quantity: product.stock,
          reserved_quantity: 0
        });

      if (invError) {
        console.log(`      Inventory creation failed: ${invError.message}`);
      } else {
        console.log(`     Inventory: ${product.stock} units available`);
      }

      createdProducts.push({ ...data, stock: product.stock });
    }

    // Create buyer-seller mapping if not exists
    console.log('\n Setting up buyer-seller relationship...');
    const { error: mappingError } = await supabase
      .from('buyer_seller_mapping')
      .upsert({
        buyer_id: buyer.user_id,
        seller_id: seller.user_id,
        status: 'APPROVED'
      });

    if (mappingError) {
      console.log(`    Mapping error: ${mappingError.message}`);
    } else {
      console.log(`   Buyer can order from seller`);
    }

    // Summary
    console.log('\n Summary:');
    console.log(`  Products created: ${createdProducts.length}`);
    console.log(`  Total inventory value: $${createdProducts.reduce((sum, p) => sum + (p.price * p.stock), 0).toFixed(2)}`);
    console.log(`  Seller: ${seller.name}`);
    console.log(`  Buyer: ${buyer.name}`);

    console.log('\n Sample data created successfully!');
    console.log('\n Product IDs for testing:');
    createdProducts.forEach(p => {
      console.log(`  ${p.name}: ${p.product_id}`);
    });

    console.log('\n Next: Run end-to-end test with: node test-order-flow.js\n');

  } catch (error) {
    console.error('\n Error:', error.message);
    process.exit(1);
  }
}

createSampleData();
