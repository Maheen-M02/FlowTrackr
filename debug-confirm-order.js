// Debug order confirmation

async function debugConfirm() {
  try {
    // Login as seller
    const sellerLogin = await fetch('http://localhost:3001/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'seller@test.com', password: 'Test123!@#' })
    });
    const sellerData = await sellerLogin.json();
    const sellerToken = sellerData.data.token;
    
    // Get pending orders
    const ordersRes = await fetch('http://localhost:3001/api/v1/orders/my-orders', {
      headers: { 'Authorization': `Bearer ${sellerToken}` }
    });
    const ordersData = await ordersRes.json();
    const pendingOrders = (ordersData.data || []).filter(o => o.status === 'PENDING');
    
    console.log('Pending orders:', pendingOrders.length);
    
    if (pendingOrders.length > 0) {
      const orderId = pendingOrders[0].order_id;
      console.log(`\nConfirming order #${orderId}...`);
      
      const confirmRes = await fetch(`http://localhost:3001/api/v1/orders/${orderId}/confirm`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${sellerToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pickupAddress: '123 Seller Street, City, State 12345',
          dropAddress: '456 Buyer Avenue, Town, State 67890'
        })
      });
      
      const confirmText = await confirmRes.text();
      console.log('Response status:', confirmRes.status);
      console.log('Response body:', confirmText);
      
      try {
        const confirmData = JSON.parse(confirmText);
        console.log('\nParsed response:', JSON.stringify(confirmData, null, 2));
      } catch (e) {
        console.log('Could not parse as JSON');
      }
    } else {
      console.log('No pending orders to confirm');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
    console.error(error.stack);
  }
}

debugConfirm();
