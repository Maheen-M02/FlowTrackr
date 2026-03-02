/**
 * Get OTP table columns from information_schema
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function getColumns() {
  console.log('Getting otp_verifications table columns from information_schema...\n');
  
  try {
    // Query information_schema directly using PostgREST
    const { data, error } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable, column_default')
      .eq('table_name', 'otp_verifications')
      .order('ordinal_position');
    
    if (error) {
      console.log('Error (information_schema might not be exposed):', error.message);
      console.log('\nTrying alternative approach - checking all tables...\n');
      
      // Try to list all tables to see if otp_verifications exists
      const { data: tables, error: tablesError } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_schema', 'public')
        .like('table_name', '%otp%');
      
      if (tablesError) {
        console.log('Cannot access information_schema:', tablesError.message);
      } else {
        console.log('Tables matching "otp":', tables);
      }
    } else {
      console.log('Columns in otp_verifications table:');
      console.table(data);
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

getColumns();
