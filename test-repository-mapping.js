require('dotenv').config();
const { supabaseClient } = require('./dist/config/supabase');
const { OrderRepository } = require('./dist/modules/orders/orders.repository');

async function testMapping() {
  const buyerId = '69ade65a-2943-48d6-8497-61cb112471a1';
  const sellerId = '0cc2d486-fcc8-4f92-ae83-eeada1d04a3a';

  console.log('Testing OrderRepository.getBuyerSellerMapping...');
  console.log('Buyer ID:', buyerId);
  console.log('Seller ID:', sellerId);
  console.log();

  const repo = new OrderRepository(supabaseClient);

  try {
    const mapping = await repo.getBuyerSellerMapping(buyerId, sellerId);
    
    if (mapping) {
      console.log('✅ Mapping found:', mapping);
    } else {
      console.log('❌ Mapping not found (returned null)');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('   Status:', error.statusCode);
  }
}

testMapping();
