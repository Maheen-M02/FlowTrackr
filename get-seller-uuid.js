const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function getSellerUUID() {
  try {
    // Get seller user
    const { data: seller } = await supabase
      .from('sellers')
      .select('*, app_users(*)')
      .limit(1)
      .single();

    if (seller) {
      console.log('Seller found:');
      console.log('- Seller ID (integer):', seller.seller_id);
      console.log('- User ID (UUID):', seller.user_id);
      console.log('- Name:', seller.app_users?.name);
      console.log('- Warehouse:', seller.warehouse_address);
      
      // Get a product from this seller
      const { data: product } = await supabase
        .from('products')
        .select('*')
        .eq('seller_id', seller.seller_id)
        .limit(1)
        .single();

      if (product) {
        console.log('\nProduct from this seller:');
        console.log('- Product ID:', product.product_id);
        console.log('- Name:', product.name);
        console.log('- Price:', product.price);
        console.log('- Seller ID (in products table):', product.seller_id);
      }

      console.log('\n✅ Use this seller user_id for orders:', seller.user_id);
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

getSellerUUID();
