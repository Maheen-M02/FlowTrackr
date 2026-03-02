const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkUsers() {
  console.log('🔍 Checking users...\n');

  try {
    // Get all users
    const { data: users, error } = await supabase
      .from('app_users')
      .select('*');

    if (error) {
      console.error('❌ Error:', error);
      return;
    }

    console.log(`Found ${users.length} users:\n`);
    users.forEach(u => {
      console.log('User:', JSON.stringify(u, null, 2));
    });

    // Get buyers
    const { data: buyers, error: buyersError } = await supabase
      .from('buyers')
      .select('*');

    if (buyersError) {
      console.error('\n❌ Buyers error:', buyersError);
    } else {
      console.log(`\nFound ${buyers.length} buyers:`);
      buyers.forEach(b => console.log('  ', JSON.stringify(b, null, 2)));
    }

    // Get sellers
    const { data: sellers, error: sellersError } = await supabase
      .from('sellers')
      .select('*');

    if (sellersError) {
      console.error('\n❌ Sellers error:', sellersError);
    } else {
      console.log(`\nFound ${sellers.length} sellers:`);
      sellers.forEach(s => console.log('  ', JSON.stringify(s, null, 2)));
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkUsers();
