const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function discoverStructure() {
  console.log('🔍 Discovering table structures...\n');
  
  // Check if buyers/sellers/drivers tables need records
  const { data: users } = await supabase.from('app_users').select('*');
  const buyer = users.find(u => u.role === 'BUYER');
  const seller = users.find(u => u.role === 'SELLER');
  const driver = users.find(u => u.role === 'DRIVER');
  
  console.log('Test users found:');
  console.log(`  Buyer: ${buyer.name} (${buyer.user_id})`);
  console.log(`  Seller: ${seller.name} (${seller.user_id})`);
  console.log(`  Driver: ${driver.name} (${driver.user_id})\n`);
  
  // Check buyers table
  console.log('📋 BUYERS TABLE');
  const { data: buyers, error: buyersError } = await supabase.from('buyers').select('*');
  if (buyersError) {
    console.log(`  Error: ${buyersError.message}`);
  } else {
    console.log(`  Records: ${buyers.length}`);
    if (buyers.length > 0) {
      console.log(`  Columns: ${Object.keys(buyers[0]).join(', ')}`);
      console.log(`  Sample:`, buyers[0]);
    }
  }
  
  // Check sellers table
  console.log('\n📋 SELLERS TABLE');
  const { data: sellers, error: sellersError } = await supabase.from('sellers').select('*');
  if (sellersError) {
    console.log(`  Error: ${sellersError.message}`);
  } else {
    console.log(`  Records: ${sellers.length}`);
    if (sellers.length > 0) {
      console.log(`  Columns: ${Object.keys(sellers[0]).join(', ')}`);
      console.log(`  Sample:`, sellers[0]);
    }
  }
  
  // Check drivers table
  console.log('\n📋 DRIVERS TABLE');
  const { data: drivers, error: driversError } = await supabase.from('drivers').select('*');
  if (driversError) {
    console.log(`  Error: ${driversError.message}`);
  } else {
    console.log(`  Records: ${drivers.length}`);
    if (drivers.length > 0) {
      console.log(`  Columns: ${Object.keys(drivers[0]).join(', ')}`);
      console.log(`  Sample:`, drivers[0]);
    }
  }
  
  // Check products table structure
  console.log('\n📋 PRODUCTS TABLE');
  const { data: products, error: productsError } = await supabase.from('products').select('*');
  if (productsError) {
    console.log(`  Error: ${productsError.message}`);
  } else {
    console.log(`  Records: ${products.length}`);
    if (products.length > 0) {
      console.log(`  Columns: ${Object.keys(products[0]).join(', ')}`);
      console.log(`  Sample:`, products[0]);
    }
  }
}

discoverStructure();
