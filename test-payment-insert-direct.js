const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testPaymentInsert() {
  console.log('=== Testing Payment Insert ===\n');

  try {
    // Test 1: Direct insert using Supabase client
    console.log('Test 1: Direct insert using Supabase client...');
    const { data: directData, error: directError } = await supabase
      .from('payments')
      .insert({
        order_id: 32,
        amount: 112,
        status: 'COMPLETED',
      })
      .select();

    if (directError) {
      console.log('❌ Direct insert failed:', directError);
    } else {
      console.log('✓ Direct insert succeeded:', directData);
    }

    // Test 2: Insert using execute_sql RPC
    console.log('\nTest 2: Insert using execute_sql RPC...');
    const { data: rpcData, error: rpcError } = await supabase.rpc('execute_sql', {
      query: `
        INSERT INTO payments (order_id, amount, status, created_at)
        VALUES ($1, $2, $3, NOW())
        RETURNING *
      `,
      params: [32, 112, 'COMPLETED'],
    });

    if (rpcError) {
      console.log('❌ RPC insert failed:');
      console.log('Error code:', rpcError.code);
      console.log('Error message:', rpcError.message);
      console.log('Error details:', rpcError.details);
      console.log('Error hint:', rpcError.hint);
    } else {
      console.log('✓ RPC insert succeeded:', rpcData);
    }

    // Test 3: Check if payments table exists and has correct structure
    console.log('\nTest 3: Checking payments table structure...');
    const { data: tableInfo, error: tableError } = await supabase.rpc('execute_sql', {
      query: `
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'payments'
        ORDER BY ordinal_position;
      `,
      params: [],
    });

    if (tableError) {
      console.log('❌ Failed to get table info:', tableError);
    } else {
      console.log('✓ Payments table structure:');
      console.table(tableInfo);
    }

    // Test 4: Check RLS status
    console.log('\nTest 4: Checking RLS status for payments table...');
    const { data: rlsData, error: rlsError } = await supabase.rpc('execute_sql', {
      query: `
        SELECT tablename, rowsecurity
        FROM pg_tables
        WHERE tablename = 'payments' AND schemaname = 'public';
      `,
      params: [],
    });

    if (rlsError) {
      console.log('❌ Failed to check RLS:', rlsError);
    } else {
      console.log('✓ RLS status:', rlsData);
    }

  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

testPaymentInsert();
