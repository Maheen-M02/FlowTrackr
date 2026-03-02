const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSchema() {
  console.log('🔍 Checking buyer_seller_mapping schema...\n');

  try {
    // Try to get existing mappings to see structure
    const { data, error } = await supabase
      .from('buyer_seller_mapping')
      .select('*')
      .limit(1);

    if (error) {
      console.error('❌ Error:', error);
    } else {
      console.log('Sample mapping (if any):', data);
    }

    // Try inserting without status
    console.log('\n📝 Attempting to insert mapping without status...');
    const { data: inserted, error: insertError } = await supabase
      .from('buyer_seller_mapping')
      .insert({
        buyer_id: '69ade65a-2943-48d6-8497-61cb112471a1',
        seller_id: '0cc2d486-fcc8-4f92-ae83-eeada1d04a3a'
      })
      .select();

    if (insertError) {
      console.error('❌ Insert error:', insertError);
    } else {
      console.log('✅ Successfully inserted mapping!');
      console.log('   Data:', inserted);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkSchema();
