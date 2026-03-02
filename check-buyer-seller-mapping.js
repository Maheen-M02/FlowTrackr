require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const client = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkMapping() {
  const buyerId = '69ade65a-2943-48d6-8497-61cb112471a1'; // Test Buyer
  const sellerId = '0cc2d486-fcc8-4f92-ae83-eeada1d04a3a'; // Test Seller

  console.log('Checking buyer-seller mapping...');
  console.log('Buyer ID:', buyerId);
  console.log('Seller ID:', sellerId);
  console.log();

  const { data, error } = await client
    .from('buyer_seller_mapping')
    .select('*')
    .eq('buyer_id', buyerId)
    .eq('seller_id', sellerId);

  if (error) {
    console.error('❌ Error:', error);
    return;
  }

  if (!data || data.length === 0) {
    console.log('❌ No mapping found!');
    console.log('\nCreating mapping...');
    
    const { data: newMapping, error: insertError } = await client
      .from('buyer_seller_mapping')
      .insert({
        buyer_id: buyerId,
        seller_id: sellerId
      })
      .select();

    if (insertError) {
      console.error('❌ Failed to create mapping:', insertError);
    } else {
      console.log('✅ Mapping created:', newMapping);
    }
  } else {
    console.log('✅ Mapping exists:', data);
  }
}

checkMapping();
