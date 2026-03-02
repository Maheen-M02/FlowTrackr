require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function diagnose() {
  console.log('=== Diagnosing OTP Completion Issue ===\n');

  // 1. Check RLS status on all tables
  console.log('1. Checking RLS status...');
  const { data: rlsStatus } = await supabase.rpc('execute_sql', {
    query: `
      SELECT tablename, rowsecurity 
      FROM pg_tables 
      WHERE schemaname = 'public' 
        AND tablename IN ('drivers', 'shipments', 'orders', 'otp_verifications', 'payments', 'inventory')
      ORDER BY tablename;
    `,
    params: []
  });
  console.log('RLS Status:', rlsStatus);
  console.log();

  // 2. Check driver exists
  console.log('2. Checking driver exists...');
  const { data: driver, error: driverError } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', '2eecd559-2eaf-41db-86a3-3a271061857e')
    .single();
  console.log('Driver:', driver);
  console.log('Error:', driverError);
  console.log();

  // 3. Check for DELIVERED shipments
  console.log('3. Checking for DELIVERED shipments...');
  const { data: deliveredShipments, error: shipError } = await supabase
    .from('shipments')
    .select('*')
    .eq('status', 'DELIVERED')
    .limit(5);
  console.log('DELIVERED shipments:', deliveredShipments);
  console.log('Count:', deliveredShipments ? deliveredShipments.length : 0);
  console.log();

  if (deliveredShipments && deliveredShipments.length > 0) {
    const shipment = deliveredShipments[0];
    console.log('4. Checking OTP for shipment', shipment.shipment_id);
    
    const { data: otp, error: otpError } = await supabase
      .from('otp_verifications')
      .select('*')
      .eq('shipment_id', shipment.shipment_id)
      .order('otp_id', { ascending: false })
      .limit(1)
      .single();
    
    console.log('OTP:', otp);
    console.log('Error:', otpError);
    console.log();

    // 5. Check order exists
    console.log('5. Checking order exists...');
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('order_id', shipment.order_id)
      .single();
    console.log('Order:', order);
    console.log('Error:', orderError);
    console.log();

    // 6. Check order items
    console.log('6. Checking order items...');
    const { data: orderItems, error: itemsError } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', shipment.order_id);
    console.log('Order Items:', orderItems);
    console.log('Count:', orderItems ? orderItems.length : 0);
    console.log();

    // 7. Check inventory for products
    if (orderItems && orderItems.length > 0) {
      console.log('7. Checking inventory...');
      for (const item of orderItems) {
        const { data: inventory, error: invError } = await supabase
          .from('inventory')
          .select('*')
          .eq('product_id', item.product_id)
          .single();
        console.log(`Product ${item.product_id}:`, inventory);
        if (invError) console.log('  Error:', invError);
      }
      console.log();
    }

    // 8. Test driver update
    console.log('8. Testing driver status update...');
    const { data: updateResult, error: updateError } = await supabase
      .from('drivers')
      .update({ status: 'AVAILABLE' })
      .eq('driver_id', shipment.driver_id)
      .select();
    console.log('Update result:', updateResult);
    console.log('Update error:', updateError);
    console.log();
  }

  // 9. Check for any constraint issues
  console.log('9. Checking table constraints...');
  const { data: constraints } = await supabase.rpc('execute_sql', {
    query: `
      SELECT 
        tc.table_name, 
        tc.constraint_name, 
        tc.constraint_type
      FROM information_schema.table_constraints tc
      WHERE tc.table_schema = 'public'
        AND tc.table_name IN ('drivers', 'shipments', 'orders', 'otp_verifications', 'payments')
      ORDER BY tc.table_name, tc.constraint_type;
    `,
    params: []
  });
  console.log('Constraints:', constraints);
  console.log();

  console.log('=== Diagnosis Complete ===');
}

diagnose().catch(console.error);
