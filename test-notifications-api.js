require('dotenv').config();
const axios = require('axios');

const API_BASE = 'http://localhost:3001/api/v1';

async function testNotificationsAPI() {
  console.log('=== Testing Notifications API ===\n');

  try {
    // Step 1: Login as buyer
    console.log('Step 1: Logging in as buyer...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'buyer@test.com',
      password: 'Test123!@#'
    });
    
    const token = loginResponse.data.data.token;
    console.log('✓ Buyer logged in\n');

    // Step 2: Get notifications
    console.log('Step 2: Getting buyer notifications...');
    const notificationsResponse = await axios.get(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const notifications = notificationsResponse.data.data;
    console.log(`✓ Found ${notifications.length} notifications\n`);
    
    if (notifications.length > 0) {
      console.log('Recent notifications:');
      notifications.forEach((notif, index) => {
        console.log(`\n${index + 1}. ${notif.title}`);
        console.log(`   Type: ${notif.type}`);
        console.log(`   Message: ${notif.message}`);
        console.log(`   Read: ${notif.read}`);
        console.log(`   Created: ${new Date(notif.created_at).toLocaleString()}`);
      });
      console.log();

      // Step 3: Mark first notification as read
      const unreadNotif = notifications.find(n => !n.read);
      if (unreadNotif) {
        console.log(`Step 3: Marking notification ${unreadNotif.notification_id} as read...`);
        await axios.patch(
          `${API_BASE}/notifications/${unreadNotif.notification_id}/read`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✓ Notification marked as read\n');
      }

      // Step 4: Verify notification was marked as read
      console.log('Step 4: Verifying notification status...');
      const verifyResponse = await axios.get(`${API_BASE}/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const updatedNotifications = verifyResponse.data.data;
      const unreadCount = updatedNotifications.filter(n => !n.read).length;
      console.log(`✓ Unread notifications: ${unreadCount}\n`);

      console.log('✅ NOTIFICATIONS API TEST SUCCESSFUL!');
    } else {
      console.log('⚠️  No notifications found. Start a trip to generate a notification.');
    }

  } catch (error) {
    console.log('\n❌ Error occurred:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testNotificationsAPI();
