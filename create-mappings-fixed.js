const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createMappings() {
  console.log('🔗 Creating buyer-seller mappings...\n');

  try {
    // Get buyer user_id from buyers table
    const { data: buyers, error: buyerError } = await supabase
      .from('buyers')
      .select('user_id, buyer_id, company_name');

    if (buyerError) throw buyerError;

    // Get seller user_id from sellers table
    const { data: sellers, error: sellerError } = await supabase
      .from('sellers')
      .select('user_id, seller_id, warehouse_address');

    if (sellerError) throw sellerError;

    if (!buyers || buyers.length === 0) {
      console.log('❌ No buyers found');
      return;
    }

    if (!sellers || sellers.length === 0) {
      console.log('❌ No sellers found');
      return;
    }

    console.log(`Found ${buyers.length} buyer(s) and ${sellers.length} seller(s)\n`);

    // Create mappings for each buyer-seller pair
    // buyer_seller_mapping uses user_id (UUID), not buyer_id/seller_id (integer)
    const mappings = [];
    for (const buyer of buyers) {
      for (const seller of sellers) {
        mappings.push({
          buyer_id: buyer.user_id,  // UUID from app_users
          seller_id: seller.user_id, // UUID from app_users
          status: 'APPROVED'
        });
        console.log(`✅ Mapping: Buyer ${buyer.company_name} → Seller ${seller.warehouse_address}`);
        console.log(`   buyer_id: ${buyer.user_id}`);
        console.log(`   seller_id: ${seller.user_id}\n`);
      }
    }

    // Insert mappings
    const { data, error } = await supabase
      .from('buyer_seller_mapping')
      .insert(mappings)
      .select();

    if (error) {
      console.error('❌ Error creating mappings:', error);
      throw error;
    }

    console.log(`✅ Successfully created ${data.length} buyer-seller mapping(s)!`);
    console.log('\n🎉 Buyers can now see products from their mapped sellers!');
    console.log('\nRefresh the frontend to see products appear.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createMappings();
