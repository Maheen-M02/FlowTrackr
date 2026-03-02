const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createMappings() {
  console.log('🔗 Creating buyer-seller mappings...\n');

  try {
    // Get buyer user_id
    const { data: buyers, error: buyerError } = await supabase
      .from('app_users')
      .select('user_id, email, name')
      .eq('role', 'BUYER');

    if (buyerError) throw buyerError;

    // Get seller user_id
    const { data: sellers, error: sellerError } = await supabase
      .from('app_users')
      .select('user_id, email, name')
      .eq('role', 'SELLER');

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
    const mappings = [];
    for (const buyer of buyers) {
      for (const seller of sellers) {
        mappings.push({
          buyer_id: buyer.user_id,
          seller_id: seller.user_id,
          status: 'APPROVED'
        });
        console.log(`✅ Mapping: ${buyer.name} (${buyer.email}) → ${seller.name} (${seller.email})`);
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

    console.log(`\n✅ Successfully created ${data.length} buyer-seller mapping(s)!`);
    console.log('\n🎉 Buyers can now see products from their mapped sellers!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createMappings();
