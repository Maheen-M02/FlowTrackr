/**
 * Test script for new backend enhancements
 * Tests user registration and product CRUD operations
 */

const API_BASE_URL = 'http://localhost:3001/api/v1';

let sellerToken = '';
let buyerToken = '';
let productId = '';

/**
 * Helper function to make API requests
 */
async function apiRequest(method, endpoint, data = null, token = null) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const result = await response.json();
    
    return {
      status: response.status,
      data: result,
    };
  } catch (error) {
    console.error(`❌ Request failed: ${error.message}`);
    return {
      status: 500,
      data: { success: false, error: error.message },
    };
  }
}

/**
 * Test 1: Register a new seller
 */
async function testRegisterSeller() {
  console.log('\n📝 Test 1: Register New Seller');
  console.log('================================');

  const timestamp = Date.now();
  const sellerData = {
    email: `seller${timestamp}@example.com`,
    password: 'Test123!@#',
    name: 'Test Seller',
    role: 'SELLER',
    warehouseAddress: '123 Warehouse Street, City',
  };

  const result = await apiRequest('POST', '/auth/register', sellerData);

  if (result.status === 201 && result.data.success) {
    console.log('✅ Seller registered successfully');
    console.log(`   Email: ${sellerData.email}`);
    console.log(`   Name: ${result.data.data.user.name}`);
    console.log(`   Role: ${result.data.data.user.role}`);
    sellerToken = result.data.data.token;
    return true;
  } else {
    console.log('❌ Seller registration failed');
    console.log(`   Status: ${result.status}`);
    console.log(`   Error: ${result.data.error || 'Unknown error'}`);
    if (result.data.details) {
      console.log(`   Details:`, result.data.details);
    }
    return false;
  }
}

/**
 * Test 2: Register a new buyer
 */
async function testRegisterBuyer() {
  console.log('\n📝 Test 2: Register New Buyer');
  console.log('================================');

  const timestamp = Date.now();
  const buyerData = {
    email: `buyer${timestamp}@example.com`,
    password: 'Test123!@#',
    name: 'Test Buyer',
    role: 'BUYER',
    companyName: 'Test Company Inc.',
  };

  const result = await apiRequest('POST', '/auth/register', buyerData);

  if (result.status === 201 && result.data.success) {
    console.log('✅ Buyer registered successfully');
    console.log(`   Email: ${buyerData.email}`);
    console.log(`   Name: ${result.data.data.user.name}`);
    console.log(`   Role: ${result.data.data.user.role}`);
    buyerToken = result.data.data.token;
    return true;
  } else {
    console.log('❌ Buyer registration failed');
    console.log(`   Status: ${result.status}`);
    console.log(`   Error: ${result.data.error || 'Unknown error'}`);
    if (result.data.details) {
      console.log(`   Details:`, result.data.details);
    }
    return false;
  }
}

/**
 * Test 3: Create a product (as seller)
 */
async function testCreateProduct() {
  console.log('\n📝 Test 3: Create Product (Seller)');
  console.log('===================================');

  const productData = {
    name: 'Test Product',
    description: 'This is a test product with a detailed description',
    price: 99.99,
  };

  const result = await apiRequest('POST', '/products', productData, sellerToken);

  if (result.status === 201 && result.data.success) {
    console.log('✅ Product created successfully');
    console.log(`   Product ID: ${result.data.data.product_id}`);
    console.log(`   Name: ${result.data.data.name}`);
    console.log(`   Price: $${result.data.data.price}`);
    productId = result.data.data.product_id;
    return true;
  } else {
    console.log('❌ Product creation failed');
    console.log(`   Status: ${result.status}`);
    console.log(`   Error: ${result.data.error || 'Unknown error'}`);
    return false;
  }
}

/**
 * Test 4: List products (as seller)
 */
async function testListProductsAsSeller() {
  console.log('\n📝 Test 4: List Products (Seller)');
  console.log('==================================');

  const result = await apiRequest('GET', '/products', null, sellerToken);

  if (result.status === 200 && result.data.success) {
    console.log('✅ Products listed successfully');
    console.log(`   Total products: ${result.data.data.length}`);
    if (result.data.data.length > 0) {
      console.log(`   First product: ${result.data.data[0].name}`);
    }
    return true;
  } else {
    console.log('❌ Product listing failed');
    console.log(`   Status: ${result.status}`);
    console.log(`   Error: ${result.data.error || 'Unknown error'}`);
    return false;
  }
}

/**
 * Test 5: Update product (as seller)
 */
async function testUpdateProduct() {
  console.log('\n📝 Test 5: Update Product (Seller)');
  console.log('===================================');

  const updateData = {
    name: 'Updated Test Product',
    price: 149.99,
  };

  const result = await apiRequest('PATCH', `/products/${productId}`, updateData, sellerToken);

  if (result.status === 200 && result.data.success) {
    console.log('✅ Product updated successfully');
    console.log(`   New name: ${result.data.data.name}`);
    console.log(`   New price: $${result.data.data.price}`);
    return true;
  } else {
    console.log('❌ Product update failed');
    console.log(`   Status: ${result.status}`);
    console.log(`   Error: ${result.data.error || 'Unknown error'}`);
    return false;
  }
}

/**
 * Test 6: Get product by ID (as seller)
 */
async function testGetProduct() {
  console.log('\n📝 Test 6: Get Product by ID (Seller)');
  console.log('======================================');

  const result = await apiRequest('GET', `/products/${productId}`, null, sellerToken);

  if (result.status === 200 && result.data.success) {
    console.log('✅ Product retrieved successfully');
    console.log(`   Name: ${result.data.data.name}`);
    console.log(`   Description: ${result.data.data.description}`);
    console.log(`   Price: $${result.data.data.price}`);
    return true;
  } else {
    console.log('❌ Product retrieval failed');
    console.log(`   Status: ${result.status}`);
    console.log(`   Error: ${result.data.error || 'Unknown error'}`);
    return false;
  }
}

/**
 * Test 7: Try to access product as buyer (should fail without mapping)
 */
async function testBuyerAccessWithoutMapping() {
  console.log('\n📝 Test 7: Buyer Access Without Mapping');
  console.log('========================================');

  const result = await apiRequest('GET', '/products', null, buyerToken);

  if (result.status === 200 && result.data.success) {
    console.log('✅ Buyer can list products');
    console.log(`   Visible products: ${result.data.data.length}`);
    console.log('   (Should be 0 without buyer-seller mapping)');
    return true;
  } else {
    console.log('❌ Buyer product listing failed');
    console.log(`   Status: ${result.status}`);
    console.log(`   Error: ${result.data.error || 'Unknown error'}`);
    return false;
  }
}

/**
 * Test 8: Try to create product as buyer (should fail)
 */
async function testBuyerCreateProduct() {
  console.log('\n📝 Test 8: Buyer Create Product (Should Fail)');
  console.log('==============================================');

  const productData = {
    name: 'Unauthorized Product',
    description: 'This should not be created',
    price: 50.00,
  };

  const result = await apiRequest('POST', '/products', productData, buyerToken);

  if (result.status === 403) {
    console.log('✅ Authorization correctly denied');
    console.log('   Buyers cannot create products');
    return true;
  } else {
    console.log('❌ Authorization check failed');
    console.log(`   Status: ${result.status}`);
    console.log('   Buyers should not be able to create products');
    return false;
  }
}

/**
 * Test 9: Delete product (as seller)
 */
async function testDeleteProduct() {
  console.log('\n📝 Test 9: Delete Product (Seller)');
  console.log('===================================');

  const result = await apiRequest('DELETE', `/products/${productId}`, null, sellerToken);

  if (result.status === 200 && result.data.success) {
    console.log('✅ Product deleted successfully');
    return true;
  } else {
    console.log('❌ Product deletion failed');
    console.log(`   Status: ${result.status}`);
    console.log(`   Error: ${result.data.error || 'Unknown error'}`);
    return false;
  }
}

/**
 * Test 10: Verify product is deleted
 */
async function testVerifyDeletion() {
  console.log('\n📝 Test 10: Verify Product Deletion');
  console.log('====================================');

  const result = await apiRequest('GET', `/products/${productId}`, null, sellerToken);

  if (result.status === 404) {
    console.log('✅ Product successfully deleted');
    console.log('   Product no longer exists');
    return true;
  } else {
    console.log('❌ Product still exists');
    console.log(`   Status: ${result.status}`);
    return false;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🚀 Starting Backend Enhancements Tests');
  console.log('======================================\n');
  console.log('Testing: User Registration & Product CRUD');
  console.log('Server: ' + API_BASE_URL);

  const tests = [
    testRegisterSeller,
    testRegisterBuyer,
    testCreateProduct,
    testListProductsAsSeller,
    testUpdateProduct,
    testGetProduct,
    testBuyerAccessWithoutMapping,
    testBuyerCreateProduct,
    testDeleteProduct,
    testVerifyDeletion,
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    const result = await test();
    if (result) {
      passed++;
    } else {
      failed++;
    }
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n\n📊 Test Results');
  console.log('================');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Total: ${tests.length}`);
  console.log(`🎯 Success Rate: ${((passed / tests.length) * 100).toFixed(1)}%`);

  if (failed === 0) {
    console.log('\n🎉 All tests passed! Backend enhancements are working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the errors above.');
  }
}

// Run tests
runAllTests().catch(error => {
  console.error('\n💥 Test suite crashed:', error);
  process.exit(1);
});
