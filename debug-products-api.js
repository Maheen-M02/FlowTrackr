const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function debugProductsAPI() {
  console.log('🔍 Debugging Products API Issue...\n');

  try {
    // 1. Check if buyers table exists and has data
    console.log('1️⃣ Checking buyers table...');
    const { data: buyers, error: buyersError } = await supabase
      .from('buyers')
      .select('*');
    
    if (buyersError) {
      console.log('❌ Buyers table error:', buyersError.message);
      console.log('   This might be the issue - buyers table may not exist!\n');
    } else {
      console.log(`✅ Buyers table exists with ${buyers?.length || 0} records`);
      if (buyers && buyers.length > 0) {
        console.log('   Sample:', buyers[0]);
      }
    }

    // 2. Check if sellers table exists and has data
    console.log('\n2️⃣ Checking sellers table...');
    const { data: sellers, error: sellersError } = await supabase
      .from('sellers')
      .select('*');
    
    if (sellersError) {
      console.log('❌ Sellers table error:', sellersError.message);
      console.log('   This might be the issue - sellers table may not exist!\n');
    } else {
      console.log(`✅ Sellers table exists with ${sellers?.length || 0} records`);
      if (sellers && sellers.length > 0) {
        console.log('   Sample:', sellers[0]);
      }
    }

    // 3. Check app_users table
    console.log('\n3️⃣ Checking app_users table...');
    const { data: users, error: usersError } = await supabase
      .from('app_users')
      .select('user_id, email, role, name');
    
    if (usersError) {
      console.log('❌ App users error:', usersError.message);
    } else {
      console.log(`✅ Found ${users?.length || 0} users`);
      users?.forEach(u => console.log(`   - ${u.name} (${u.email}) - ${u.role}`));
    }

    // 4. Check products table
    console.log('\n4️⃣ Checking products table...');
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*');
    
    if (productsError) {
      console.log('❌ Products error:', productsError.message);
    } else {
      console.log(`✅ Found ${products?.length || 0} products`);
      if (products && products.length > 0) {
        console.log('   Sample:', products[0]);
      }
    }

    // 5. Check buyer_seller_mapping
    console.log('\n5️⃣ Checking buyer_seller_mapping table...');
    const { data: mappings, error: mappingsError } = await supabase
      .from('buyer_seller_mapping')
      .select('*');
    
    if (mappingsError) {
      console.log('❌ Mappings error:', mappingsError.message);
    } else {
      console.log(`✅ Found ${mappings?.length || 0} mappings`);
      if (mappings && mappings.length > 0) {
        console.log('   Sample:', mappings[0]);
      }
    }

    // 6. Check table structure
    console.log('\n6️⃣ Checking table structures...');
    const { data: tables, error: tablesError } = await supabase.rpc('execute_sql', {
      query: `
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN ('buyers', 'sellers', 'products', 'app_users', 'buyer_seller_mapping')
        ORDER BY table_name;
      `
    });

    if (tablesError) {
      console.log('❌ Error checking tables:', tablesError.message);
    } else {
      console.log('✅ Tables in database:', tables?.map(t => t.table_name).join(', '));
    }

    console.log('\n' + '='.repeat(60));
    console.log('\n💡 DIAGNOSIS:');
    
    if (buyersError || sellersError) {
      console.log('\n⚠️  ISSUE FOUND: buyers/sellers tables are missing!');
      console.log('\nThe backend code expects these tables:');
      console.log('   - buyers (buyer_id, user_id)');
      console.log('   - sellers (seller_id, user_id)');
      console.log('\nBut your database only has:');
      console.log('   - app_users (user_id, role)');
      console.log('\nSOLUTION: The backend needs to be updated to work directly');
      console.log('with app_users table instead of separate buyers/sellers tables.');
    } else {
      console.log('\n✅ All tables exist. The issue might be elsewhere.');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

debugProductsAPI();
