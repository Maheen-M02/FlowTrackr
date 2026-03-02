require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkNotificationsTable() {
  console.log('=== Checking Notifications Table ===\n');

  try {
    // Try to query the notifications table
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .limit(5);

    if (error) {
      if (error.code === '42P01') {
        console.log('❌ Notifications table does NOT exist');
        console.log('\nTo create it, run this SQL in Supabase SQL Editor:');
        console.log('File: migrations/009_create_notifications_table.sql\n');
      } else {
        console.log('❌ Error querying notifications table:', error.message);
      }
    } else {
      console.log('✓ Notifications table EXISTS');
      console.log(`  Found ${data.length} notifications\n`);
      
      if (data.length > 0) {
        console.log('Recent notifications:');
        data.forEach(notif => {
          console.log(`  - ${notif.title} (${notif.type}) - Read: ${notif.read}`);
        });
      }
    }
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

checkNotificationsTable();
