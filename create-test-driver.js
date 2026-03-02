const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createTestDriver() {
  try {
    console.log('Creating test driver...');

    // Check if driver user already exists
    const { data: existingUser } = await supabase
      .from('app_users')
      .select('*')
      .eq('role', 'DRIVER')
      .single();

    if (existingUser) {
      console.log('Driver user already exists:', existingUser.user_id);
      
      // Check if driver profile exists
      const { data: existingDriver } = await supabase
        .from('drivers')
        .select('*')
        .eq('user_id', existingUser.user_id)
        .single();

      if (existingDriver) {
        console.log('Driver profile already exists:', existingDriver.driver_id);
        console.log('Status:', existingDriver.status);
        
        // Update status to AVAILABLE if not already
        if (existingDriver.status !== 'AVAILABLE') {
          const { error: updateError } = await supabase
            .from('drivers')
            .update({ status: 'AVAILABLE' })
            .eq('driver_id', existingDriver.driver_id);

          if (updateError) {
            console.error('Error updating driver status:', updateError);
          } else {
            console.log('✅ Driver status updated to AVAILABLE');
          }
        }
        
        return;
      }
    }

    // Get the driver user ID from auth
    const driverUserId = existingUser?.user_id || 'driver-user-id-from-auth';

    // Create driver profile
    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .insert({
        user_id: driverUserId,
        vehicle_number: 'MH-01-AB-1234',
        license_number: 'DL-1234567890',
        status: 'AVAILABLE'
      })
      .select()
      .single();

    if (driverError) {
      console.error('Error creating driver:', driverError);
      return;
    }

    console.log('✅ Test driver created successfully!');
    console.log('Driver ID:', driver.driver_id);
    console.log('User ID:', driver.user_id);
    console.log('Status:', driver.status);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

createTestDriver();
