const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkPaymentConstraints() {
  console.log('=== Checking Payment Constraints ===\n');

  try {
    // Check payment status constraint
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .limit(1);

    if (error) {
      console.log('Error querying payments:', error);
    }

    // Get constraint definition
    const { data: constraintData, error: constraintError } = await supabase
      .rpc('execute_sql', {
        query: `SELECT conname, pg_get_constraintdef(oid) as definition FROM pg_constraint WHERE conrelid = 'payments'::regclass AND contype = 'c'`,
        params: []
      });

    if (constraintError) {
      console.log('Error getting constraints (trying direct query)...');
      
      // Try without execute_sql
      const query = `
        SELECT 
          conname as constraint_name,
          pg_get_constraintdef(oid) as definition
        FROM pg_constraint 
        WHERE conrelid = 'payments'::regclass 
        AND contype = 'c';
      `;
      
      console.log('Query:', query);
      console.log('\nPlease run this query in Supabase SQL Editor to see the constraint definition.');
    } else {
      console.log('Payment constraints:');
      console.table(constraintData);
    }

    // Check PaymentStatus enum type
    console.log('\nChecking if payment_status enum exists...');
    const { data: enumData, error: enumError } = await supabase
      .from('pg_type')
      .select('typname')
      .eq('typname', 'payment_status');

    if (enumError) {
      console.log('Error checking enum:', enumError);
    } else if (enumData && enumData.length > 0) {
      console.log('✓ payment_status enum exists');
      
      // Get enum values - this won't work with execute_sql
      console.log('\nTo see enum values, run this in Supabase SQL Editor:');
      console.log(`SELECT enumlabel FROM pg_enum WHERE enumtypid = 'payment_status'::regtype ORDER BY enumsortorder;`);
    } else {
      console.log('❌ payment_status enum does not exist');
    }

  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

checkPaymentConstraints();
