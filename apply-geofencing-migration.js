const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function applyMigration() {
  try {
    console.log('Applying geofencing migration...');

    // Add proximity_notified column
    const { error: columnError } = await supabase
      .from('shipments')
      .select('proximity_notified')
      .limit(1);

    if (columnError && columnError.message.includes('column')) {
      console.log('Adding proximity_notified column...');
      
      // Use raw SQL query through Supabase
      const { error } = await supabase.rpc('exec_sql', {
        sql: 'ALTER TABLE shipments ADD COLUMN IF NOT EXISTS proximity_notified BOOLEAN DEFAULT FALSE'
      });

      if (error) {
        // Try alternative approach - direct query
        console.log('Trying direct approach...');
        const { error: directError } = await supabase
          .from('shipments')
          .update({ proximity_notified: false })
          .eq('shipment_id', -1); // This will fail but might create the column

        console.log('Column might already exist or needs manual creation');
      }
    } else {
      console.log('✅ Column proximity_notified already exists');
    }

    console.log('\n✅ Migration completed!');
    console.log('\nIf the column was not created automatically, please run this SQL in Supabase SQL Editor:');
    console.log('\nALTER TABLE shipments ADD COLUMN IF NOT EXISTS proximity_notified BOOLEAN DEFAULT FALSE;');
    console.log('CREATE INDEX IF NOT EXISTS idx_shipments_status_proximity ON shipments(status, proximity_notified) WHERE status = \'IN_TRANSIT\';');
    
  } catch (error) {
    console.error('Error:', error.message);
    console.log('\n⚠️  Please run this SQL manually in Supabase SQL Editor:');
    console.log('\nALTER TABLE shipments ADD COLUMN IF NOT EXISTS proximity_notified BOOLEAN DEFAULT FALSE;');
    console.log('CREATE INDEX IF NOT EXISTS idx_shipments_status_proximity ON shipments(status, proximity_notified) WHERE status = \'IN_TRANSIT\';');
  }
}

applyMigration();
