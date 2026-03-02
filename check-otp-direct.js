/**
 * Check OTP table schema directly
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  console.log('Checking otp_verifications table schema...\n');
  
  try {
    // Try to select all columns to see what exists
    const { data, error } = await supabase
      .from('otp_verifications')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('Error querying table:', error.message);
      console.log('Full error:', JSON.stringify(error, null, 2));
    } else if (data && data.length > 0) {
      console.log('Sample row structure:');
      console.log(JSON.stringify(data[0], null, 2));
      console.log('\nColumns found:', Object.keys(data[0]).join(', '));
    } else {
      console.log('Table exists but has no rows.');
      console.log('Attempting to insert a test row to discover schema...\n');
      
      // Try minimal insert to see what columns are required
      const { data: insertData, error: insertError } = await supabase
        .from('otp_verifications')
        .insert({
          shipment_id: 999999,
          otp: 'TEST123',
          verified: false
        })
        .select()
        .single();
      
      if (insertError) {
        console.log('Insert error (this helps us understand the schema):');
        console.log(insertError.message);
      } else {
        console.log('Test insert successful! Row structure:');
        console.log(JSON.stringify(insertData, null, 2));
        console.log('\nColumns found:', Object.keys(insertData).join(', '));
        
        // Clean up test row
        await supabase
          .from('otp_verifications')
          .delete()
          .eq('otp_id', insertData.otp_id);
        console.log('\nTest row cleaned up.');
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkSchema();
