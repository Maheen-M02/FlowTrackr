/**
 * Check the orders table constraint to see what status values are allowed
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkConstraint() {
  console.log('🔍 Checking orders table constraint\n');

  try {
    // Query to get the check constraint definition
    const { data, error } = await supabase.rpc('execute_sql', {
      query: `
        SELECT 
          conname as constraint_name,
          pg_get_constraintdef(oid) as constraint_definition
        FROM pg_constraint
        WHERE conrelid = 'orders'::regclass
          AND contype = 'c'
          AND conname LIKE '%status%';
      `
    });

    if (error) {
      console.log('⚠️  Could not query constraint (trying alternative method)');
      
      // Try getting table definition
      const { data: tableData, error: tableError } = await supabase.rpc('execute_sql', {
        query: `
          SELECT column_name, data_type, udt_name
          FROM information_schema.columns
          WHERE table_name = 'orders' AND column_name = 'status';
        `
      });
      
      if (tableError) {
        console.log('❌ Error:', tableError.message);
      } else {
        console.log('📋 Status column info:', tableData);
      }
      
      // Try to get enum values if it's an enum type
      const { data: enumData, error: enumError } = await supabase.rpc('execute_sql', {
        query: `
          SELECT enumlabel
          FROM pg_enum
          WHERE enumtypid = (
            SELECT oid
            FROM pg_type
            WHERE typname = 'order_status'
          )
          ORDER BY enumsortorder;
        `
      });
      
      if (!enumError && enumData) {
        console.log('\n✅ Allowed order status values:');
        enumData.forEach(row => {
          console.log(`   - ${row.enumlabel}`);
        });
      }
    } else {
      console.log('✅ Constraint found:', data);
    }

    // Also check what status we're trying to use
    console.log('\n📝 Code is using status: "PENDING"');
    console.log('   (from OrderStatus.PENDING in database.types.ts)');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkConstraint();
