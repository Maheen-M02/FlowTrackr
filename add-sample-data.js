const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function addSampleData() {
  console.log('📦 Adding sample products and inventory...\n');

  try {
    // Get seller and buyer profiles
    const { data: users } = await supabase.from('app_users').select('user_id, name, role');
    const sellerUser = users.find(u => u.role === 'SELLER');
    const buyerUser = users.find(u => u.role === 'BUYER');
    
    if (!sellerUser || !buyerUser) {
      console.log('❌ Users not found. Run: node create-users-automated.js');
      return;
    }

    // Get the seller profile to get seller_id (bigint)
    const { data: sellerProfile } = await supabase
      .from('sellers')
      .select('*')
      .eq('user_id', sellerUser.user_id)
      .single();
    
    const { data: buyerProfile } = await supabase
      .from('buyers')
      .select('*')
      .eq('user_id', buyerUser.user_id)
      .single();
    
    if (!sellerProfile || !buyerProfile) {
      console.log('❌ Profiles not found. Run: node setup-user-profiles.js');
      return;
    }

    console.log(`✅ Seller: ${sellerUser.name} (seller_id: ${sellerProfile.seller_id})`);
    console.log(`✅ Buyer: ${buyerUser.name} (buyer_id: ${buyerProfile.buyer_id})\n`);

    // Create products with seller_id (bigint)
    const products = [
      { name: 'Laptop', price: 1200.00 },
      { name: 'Mouse', price: 25.00 },
      { name: 'Keyboard', price: 80.00 }
    ];

    console.log('📝 Creating products...');
    const createdProducts = [];

    for (const product of products) {
      const { data, error } = await supabase
        .from('products')
        .insert({ 
          seller_id: sellerProfile.seller_id, 
          name: product.name, 
          price: product.price 
        })
        .select()
        .single();

      if (error) {
        console.log(`  ❌ Failed: ${product.name} - ${error.message}`);
      } else {
        console.log(`  ✅ Created: ${product.name} ($${product.price}) - ID: ${data.product_id}`);
        createdProducts.push(data);
      }
    }

    // Create inventory
    console.log('\n📦 Creating inventory...');
    for (const product of createdProducts) {
      const quantity = 50;
      
      const { error } = await supabase
        .from('inventory')
        .insert({
          product_id: product.product_id,
          available_qty: quantity,
          reserved_qty: 0
        });

      if (error) {
        console.log(`  ❌ Failed: ${product.name} - ${error.message}`);
      } else {
        console.log(`  ✅ ${product.name}: ${quantity} units`);
      }
    }

    // Buyer-seller mapping (using bigint IDs)
    console.log('\n🔗 Setting up buyer-seller relationship...');
    const { error: mappingError } = await supabase
      .from('buyer_seller_mapping')
      .insert({ 
        buyer_id: buyerProfile.buyer_id, 
        seller_id: sellerProfile.seller_id 
      });

    if (mappingError && !mappingError.message.includes('duplicate')) {
      console.log(`  ⚠️  Warning: ${mappingError.message}`);
    } else {
      console.log(`  ✅ Relationship established`);
    }

    console.log('\n✅ Sample data created successfully!');
    console.log(`   Products: ${createdProducts.length}`);
    console.log(`   Inventory items: ${createdProducts.length}`);
    console.log('\n📋 Summary:');
    console.log(`   Seller ID: ${sellerProfile.seller_id}`);
    console.log(`   Buyer ID: ${buyerProfile.buyer_id}`);
    console.log(`   Products: ${createdProducts.map(p => p.name).join(', ')}`);
    console.log('\n🎯 Next step: Create test-order-flow.js to test complete order flow\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

addSampleData();
