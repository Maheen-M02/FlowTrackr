const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function debugShipmentInsert() {
  console.log('🔍 Debugging shipment insert...\n');

  // Test 1: Check if shipments table exists and RLS status
  console.log('1️⃣ Checking shipments table...');
  const { data: tableInfo, error: tableError } = await supabase.rpc('execute_sql', {
    query: `
      SELECT 
        tablename,
        rowsecurity as rls_enabled
      FROM pg_tables 
      WHERE schemaname = 'public' AND tablename = 'shipments'
    `,
    params: []
  });
  
  if (tableError) {
    console.error('❌ Error checking table:', tableError);
  } else {
    console.log('✅ Table info:', tableInfo);
  }

  // Test 2: Check shipments table structure
  console.log('\n2️⃣ Checking shipments columns...');
  const { data: columns, error: colError } = await supabase.rpc('execute_sql', {
    query: `
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'shipments'
      ORDER BY ordinal_position
    `,
    params: []
  });
  
  if (colError) {
    console.error('❌ Error checking columns:', colError);
  } else {
    console.log('✅ Columns:', columns);
  }

  // Test 3: Try direct insert using Supabase client (bypasses execute_sql)
  console.log('\n3️⃣ Testing direct insert with Supabase client...');
  const { data: directInsert, error: directError } = await supabase
    .from('shipments')
    .insert({
      order_id: '999',
      driver_id: 1,
      pickup_address: 'Test Pickup',
      drop_address: 'Test Drop',
      pickup_lat: 0,
      pickup_lng: 0,
      drop_lat: 0,
      drop_lng: 0,
      status: 'CREATED'
    })
    .select()
    .single();
  
  if (directError) {
    console.error('❌ Direct insert error:', directError);
  } else {
    console.log('✅ Direct insert SUCCESS:', directInsert);
    
    // Clean up test data
    await supabase.from('shipments').delete().eq('shipment_id', directInsert.shipment_id);
    console.log('🧹 Cleaned up test shipment');
  }

  // Test 4: Try insert via execute_sql RPC
  console.log('\n4️⃣ Testing insert via execute_sql RPC...');
  const { data: rpcInsert, error: rpcError } = await supabase.rpc('execute_sql', {
    query: `
      INSERT INTO shipments (
        order_id, driver_id, pickup_address, drop_address,
        pickup_lat, pickup_lng, drop_lat, drop_lng, status,
        created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
      RETURNING *
    `,
    params: ['998', 1, 'Test Pickup', 'Test Drop', 0, 0, 0, 0, 'CREATED']
  });
  
  if (rpcError) {
    console.error('❌ RPC insert error:', rpcError);
    console.error('Error details:', JSON.stringify(rpcError, null, 2));
  } else {
    console.log('✅ RPC insert SUCCESS:', rpcInsert);
    
    if (rpcInsert && rpcInsert.length > 0) {
      // Clean up test data
      await supabase.from('shipments').delete().eq('shipment_id', rpcInsert[0].shipment_id);
      console.log('🧹 Cleaned up test shipment');
    }
  }

  // Test 5: Check execute_sql function definition
  console.log('\n5️⃣ Checking execute_sql function...');
  const { data: funcDef, error: funcError } = await supabase.rpc('execute_sql', {
    query: `
      SELECT 
        proname as function_name,
        prosecdef as security_definer,
        provolatile as volatility
      FROM pg_proc 
      WHERE proname = 'execute_sql'
    `,
    params: []
  });
  
  if (funcError) {
    console.error('❌ Error checking function:', funcError);
  } else {
    console.log('✅ Function info:', funcDef);
  }
}

debugShipmentInsert().catch(console.error);
