const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

const TEST_USERS = [
  { email: 'buyer@test.com', password: 'Test123!@#', role: 'BUYER', name: 'Test Buyer', companyName: 'Test Buyer Company' },
  { email: 'seller@test.com', password: 'Test123!@#', role: 'SELLER', name: 'Test Seller', warehouseAddress: '456 Warehouse Ave, City' },
  { email: 'driver@test.com', password: 'Test123!@#', role: 'DRIVER', name: 'Test Driver', vehicleNumber: 'ABC-1234', licenseNumber: 'DL123456' }
];

async function createUser(userData) {
  console.log('Creating user:', userData.email);
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({ email: userData.email, password: userData.password, email_confirm: true });
  if (authError) {
    if (authError.message.includes('already registered')) {
      const { data: users } = await supabase.auth.admin.listUsers();
      const existingUser = users.users.find(u => u.email === userData.email);
      if (existingUser) return { userId: existingUser.id, ...userData };
    }
    throw authError;
  }
  console.log('  Auth user created:', authData.user.id);
  return { userId: authData.user.id, ...userData };
}

async function setupAppUser(user) {
  console.log('  Setting up app_user');
  const { error } = await supabase.from('app_users').upsert({ user_id: user.userId, name: user.name, role: user.role });
  if (error) throw error;
  console.log('  App user created');
}

async function setupBuyer(user) {
  console.log('  Creating buyer record');
  const { error } = await supabase.from('buyers').upsert({ buyer_id: user.userId, user_id: user.userId, company_name: user.companyName });
  if (error) throw error;
  console.log('  Buyer created');
}

async function setupSeller(user) {
  console.log('  Creating seller record');
  const { error } = await supabase.from('sellers').upsert({ seller_id: user.userId, user_id: user.userId, warehouse_address: user.warehouseAddress });
  if (error) throw error;
  console.log('  Seller created');
}

async function setupDriver(user) {
  console.log('  Creating driver record');
  const { error } = await supabase.from('drivers').upsert({ driver_id: user.userId, user_id: user.userId, vehicle_number: user.vehicleNumber, license_number: user.licenseNumber, status: 'AVAILABLE' });
  if (error) throw error;
  console.log('  Driver created');
}

async function setupBuyerSellerMapping(buyerId, sellerId) {
  console.log('Creating buyer-seller mapping');
  const { error } = await supabase.from('buyer_seller_mapping').upsert({ buyer_id: buyerId, seller_id: sellerId, status: 'APPROVED' });
  if (error) throw error;
  console.log('  Mapping created');
}

async function setupSampleProduct(sellerId) {
  console.log('Creating sample product');
  const { data: product, error: productError } = await supabase.from('products').insert({ seller_id: sellerId, name: 'Test Product', description: 'Sample product for testing', price: 100.00 }).select().single();
  if (productError) throw productError;
  console.log('  Product created:', product.product_id);
  const { error: inventoryError } = await supabase.from('inventory').insert({ product_id: product.product_id, available_quantity: 100, reserved_quantity: 0 });
  if (inventoryError) throw inventoryError;
  console.log('  Inventory created (100 units)');
  return product;
}

async function main() {
  console.log('Starting automated test user creation...\n');
  try {
    const createdUsers = [];
    for (const userData of TEST_USERS) {
      const user = await createUser(userData);
      await setupAppUser(user);
      createdUsers.push(user);
    }
    const buyer = createdUsers.find(u => u.role === 'BUYER');
    const seller = createdUsers.find(u => u.role === 'SELLER');
    const driver = createdUsers.find(u => u.role === 'DRIVER');
    await setupBuyer(buyer);
    await setupSeller(seller);
    await setupDriver(driver);
    await setupBuyerSellerMapping(buyer.userId, seller.userId);
    await setupSampleProduct(seller.userId);
    console.log('\n Setup complete! Test users created successfully.\n');
    console.log('Test Credentials:');
    console.log('  Buyer:  buyer@test.com  / Test123!@#');
    console.log('  Seller: seller@test.com / Test123!@#');
    console.log('  Driver: driver@test.com / Test123!@#');
    console.log('\nRun tests with: node test-backend.js\n');
  } catch (error) {
    console.error('\nError:', error.message);
    console.error('Details:', error);
    process.exit(1);
  }
}

main();
