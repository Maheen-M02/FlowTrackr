const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function setupProfiles() {
  console.log('🔧 Setting up user profiles in buyers/sellers/drivers tables...\n');
  
  try {
    // Get our test users
    const { data: users } = await supabase.from('app_users').select('*');
    const buyer = users.find(u => u.role === 'BUYER');
    const seller = users.find(u => u.role === 'SELLER');
    const driver = users.find(u => u.role === 'DRIVER');
    
    if (!buyer || !seller || !driver) {
      console.log('❌ Test users not found. Run: node create-users-automated.js');
      return;
    }
    
    console.log('✅ Found test users:');
    console.log(`   Buyer: ${buyer.name}`);
    console.log(`   Seller: ${seller.name}`);
    console.log(`   Driver: ${driver.name}\n`);
    
    // Update or create buyer profile
    console.log('📝 Setting up buyer profile...');
    const { data: existingBuyer } = await supabase
      .from('buyers')
      .select('*')
      .eq('user_id', buyer.user_id)
      .single();
    
    if (existingBuyer) {
      console.log('   Buyer profile already exists');
    } else {
      // Check if there's a record with null user_id we can update
      const { data: nullBuyers } = await supabase
        .from('buyers')
        .select('*')
        .is('user_id', null)
        .limit(1);
      
      if (nullBuyers && nullBuyers.length > 0) {
        const { error } = await supabase
          .from('buyers')
          .update({ 
            user_id: buyer.user_id,
            company_name: 'Test Buyer Company'
          })
          .eq('buyer_id', nullBuyers[0].buyer_id);
        
        if (error) {
          console.log(`   ❌ Error updating: ${error.message}`);
        } else {
          console.log(`   ✅ Updated buyer_id ${nullBuyers[0].buyer_id} with user_id`);
        }
      } else {
        // Create new record
        const { data, error } = await supabase
          .from('buyers')
          .insert({ 
            user_id: buyer.user_id,
            company_name: 'Test Buyer Company'
          })
          .select()
          .single();
        
        if (error) {
          console.log(`   ❌ Error creating: ${error.message}`);
        } else {
          console.log(`   ✅ Created buyer_id ${data.buyer_id}`);
        }
      }
    }
    
    // Update or create seller profile
    console.log('\n📝 Setting up seller profile...');
    const { data: existingSeller } = await supabase
      .from('sellers')
      .select('*')
      .eq('user_id', seller.user_id)
      .single();
    
    if (existingSeller) {
      console.log('   Seller profile already exists');
    } else {
      const { data: nullSellers } = await supabase
        .from('sellers')
        .select('*')
        .is('user_id', null)
        .limit(1);
      
      if (nullSellers && nullSellers.length > 0) {
        const { error } = await supabase
          .from('sellers')
          .update({ 
            user_id: seller.user_id,
            warehouse_address: '123 Warehouse St, Test City'
          })
          .eq('seller_id', nullSellers[0].seller_id);
        
        if (error) {
          console.log(`   ❌ Error updating: ${error.message}`);
        } else {
          console.log(`   ✅ Updated seller_id ${nullSellers[0].seller_id} with user_id`);
        }
      } else {
        const { data, error } = await supabase
          .from('sellers')
          .insert({ 
            user_id: seller.user_id,
            warehouse_address: '123 Warehouse St, Test City'
          })
          .select()
          .single();
        
        if (error) {
          console.log(`   ❌ Error creating: ${error.message}`);
        } else {
          console.log(`   ✅ Created seller_id ${data.seller_id}`);
        }
      }
    }
    
    // Update or create driver profile
    console.log('\n📝 Setting up driver profile...');
    const { data: existingDriver } = await supabase
      .from('drivers')
      .select('*')
      .eq('user_id', driver.user_id)
      .single();
    
    if (existingDriver) {
      console.log('   Driver profile already exists');
    } else {
      const { data: nullDrivers } = await supabase
        .from('drivers')
        .select('*')
        .is('user_id', null)
        .limit(1);
      
      if (nullDrivers && nullDrivers.length > 0) {
        const { error } = await supabase
          .from('drivers')
          .update({ 
            user_id: driver.user_id,
            vehicle_number: 'TEST-1234',
            license_number: 'DL-TEST-001',
            status: 'AVAILABLE'
          })
          .eq('driver_id', nullDrivers[0].driver_id);
        
        if (error) {
          console.log(`   ❌ Error updating: ${error.message}`);
        } else {
          console.log(`   ✅ Updated driver_id ${nullDrivers[0].driver_id} with user_id`);
        }
      } else {
        const { data, error } = await supabase
          .from('drivers')
          .insert({ 
            user_id: driver.user_id,
            vehicle_number: 'TEST-1234',
            license_number: 'DL-TEST-001',
            status: 'AVAILABLE'
          })
          .select()
          .single();
        
        if (error) {
          console.log(`   ❌ Error creating: ${error.message}`);
        } else {
          console.log(`   ✅ Created driver_id ${data.driver_id}`);
        }
      }
    }
    
    // Verify setup
    console.log('\n✅ Verifying setup...');
    const { data: buyerProfile } = await supabase
      .from('buyers')
      .select('*')
      .eq('user_id', buyer.user_id)
      .single();
    
    const { data: sellerProfile } = await supabase
      .from('sellers')
      .select('*')
      .eq('user_id', seller.user_id)
      .single();
    
    const { data: driverProfile } = await supabase
      .from('drivers')
      .select('*')
      .eq('user_id', driver.user_id)
      .single();
    
    console.log(`   Buyer: buyer_id=${buyerProfile?.buyer_id}, user_id=${buyerProfile?.user_id}`);
    console.log(`   Seller: seller_id=${sellerProfile?.seller_id}, user_id=${sellerProfile?.user_id}`);
    console.log(`   Driver: driver_id=${driverProfile?.driver_id}, user_id=${driverProfile?.user_id}`);
    
    console.log('\n✅ User profiles setup complete!');
    console.log('\nNext step: node add-sample-data.js\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

setupProfiles();
