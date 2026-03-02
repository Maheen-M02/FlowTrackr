/**
 * Check OTP table schema
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  console.log('Checking otp_verifications table schema...\n');
  
  try {
    // Try to get one row to see the structure
    const { data, error } = await supabase
      .from('otp_verifications')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('Error querying table:', error.message);
    }
    
    if (data && data.length > 0) {
      console.log('Sample row structure:');
      console.log(JSON.stringify(data[0], null, 2));
      console.log('\nColumns:', Object.keys(data[0]));
    } else {
      console.log('No rows found. Checking table info via RPC...');
      
      // Try to describe the table
      const { data: columns, error: colError } = await supabase
        .rpc('execute_sql', {
          query: `
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'otp_verifications'
            ORDER BY ordinal_position;
          `
        });
      
      if (colError) {
        console.log('Error getting columns:', colError.message);
      } else {
        console.log('Table columns:');
        console.table(columns);
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkSchema();
