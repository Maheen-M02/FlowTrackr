import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
              <p className="text-sm text-gray-600">Platform configuration and preferences</p>
            </div>
            <button
              onClick={() => navigate('/admin')}
              className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-4">
              <nav className="space-y-2">
                <TabButton
                  active={activeTab === 'general'}
                  onClick={() => setActiveTab('general')}
                  icon="⚙️"
                  label="General"
                />
                <TabButton
                  active={activeTab === 'platform'}
                  onClick={() => setActiveTab('platform')}
                  icon="🏢"
                  label="Platform"
                />
                <TabButton
                  active={activeTab === 'notifications'}
                  onClick={() => setActiveTab('notifications')}
                  icon="🔔"
                  label="Notifications"
                />
                <TabButton
                  active={activeTab === 'security'}
                  onClick={() => setActiveTab('security')}
                  icon="🔒"
                  label="Security"
                />
                <TabButton
                  active={activeTab === 'profile'}
                  onClick={() => setActiveTab('profile')}
                  icon="👤"
                  label="Admin Profile"
                />
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            {activeTab === 'general' && <GeneralSettings />}
            {activeTab === 'platform' && <PlatformSettings />}
            {activeTab === 'notifications' && <NotificationSettings />}
            {activeTab === 'security' && <SecuritySettings />}
            {activeTab === 'profile' && <AdminProfile user={user} />}
          </div>
        </div>
      </main>
    </div>
  );
};

// Tab Button
const TabButton = ({ active, onClick, icon, label }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
      active
        ? 'bg-blue-50 text-blue-700 font-semibold'
        : 'text-gray-700 hover:bg-gray-50'
    }`}
  >
    <span className="text-xl">{icon}</span>
    <span>{label}</span>
  </button>
);

// General Settings
const GeneralSettings = () => (
  <div className="bg-white rounded-lg shadow-md p-6">
    <h2 className="text-xl font-bold text-gray-900 mb-6">General Settings</h2>
    <div className="space-y-6">
      <SettingRow
        label="Platform Name"
        value="MSME Logistics"
        description="The name displayed across the platform"
      />
      <SettingRow
        label="Support Email"
        value="support@msmelogistics.com"
        description="Email for customer support inquiries"
      />
      <SettingRow
        label="Platform Status"
        value="Active"
        description="Current operational status"
        badge="success"
      />
      <SettingRow
        label="Maintenance Mode"
        value="Disabled"
        description="Enable to restrict access during maintenance"
        badge="default"
      />
    </div>
  </div>
);

// Platform Settings
const PlatformSettings = () => (
  <div className="bg-white rounded-lg shadow-md p-6">
    <h2 className="text-xl font-bold text-gray-900 mb-6">Platform Settings</h2>
    <div className="space-y-6">
      <SettingRow
        label="Platform Fee"
        value="5%"
        description="Commission charged on each transaction"
      />
      <SettingRow
        label="Minimum Order Value"
        value="₹100"
        description="Minimum amount required to place an order"
      />
      <SettingRow
        label="Maximum Order Value"
        value="₹100,000"
        description="Maximum amount allowed per order"
      />
      <SettingRow
        label="Default Currency"
        value="INR (₹)"
        description="Currency used for all transactions"
      />
      <SettingRow
        label="Auto-assign Drivers"
        value="Enabled"
        description="Automatically assign drivers to shipments"
        badge="success"
      />
    </div>
  </div>
);

// Notification Settings
const NotificationSettings = () => (
  <div className="bg-white rounded-lg shadow-md p-6">
    <h2 className="text-xl font-bold text-gray-900 mb-6">Notification Settings</h2>
    <div className="space-y-6">
      <ToggleSetting
        label="Email Notifications"
        description="Send email notifications for important events"
        enabled={true}
      />
      <ToggleSetting
        label="SMS Notifications"
        description="Send SMS alerts for critical updates"
        enabled={false}
      />
      <ToggleSetting
        label="Admin Alerts"
        description="Receive alerts for admin-level events"
        enabled={true}
      />
      <ToggleSetting
        label="Daily Reports"
        description="Receive daily summary reports via email"
        enabled={true}
      />
    </div>
  </div>
);

// Security Settings
const SecuritySettings = () => (
  <div className="bg-white rounded-lg shadow-md p-6">
    <h2 className="text-xl font-bold text-gray-900 mb-6">Security Settings</h2>
    <div className="space-y-6">
      <SettingRow
        label="Two-Factor Authentication"
        value="Disabled"
        description="Add an extra layer of security"
        badge="warning"
      />
      <SettingRow
        label="Session Timeout"
        value="30 minutes"
        description="Auto-logout after inactivity"
      />
      <SettingRow
        label="Password Policy"
        value="Strong"
        description="Minimum 8 characters with special chars"
      />
      <SettingRow
        label="Login Attempts"
        value="5 attempts"
        description="Maximum failed login attempts before lockout"
      />
      <div className="pt-4 border-t">
        <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
          Change Admin Password
        </button>
      </div>
    </div>
  </div>
);

// Admin Profile
const AdminProfile = ({ user }: any) => (
  <div className="bg-white rounded-lg shadow-md p-6">
    <h2 className="text-xl font-bold text-gray-900 mb-6">Admin Profile</h2>
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-3xl">
          👤
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{user?.name || 'Admin'}</h3>
          <p className="text-sm text-gray-600">{user?.email}</p>
          <span className="inline-block mt-1 px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
            {user?.role}
          </span>
        </div>
      </div>
      <SettingRow
        label="User ID"
        value={user?.id?.substring(0, 8) + '...' || 'N/A'}
        description="Unique identifier"
      />
      <SettingRow
        label="Account Created"
        value="January 2024"
        description="Account creation date"
      />
      <SettingRow
        label="Last Login"
        value="Today at 10:30 AM"
        description="Most recent login time"
      />
      <div className="pt-4 border-t">
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition mr-3">
          Edit Profile
        </button>
        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">
          View Activity Log
        </button>
      </div>
    </div>
  </div>
);

// Setting Row
const SettingRow = ({ label, value, description, badge }: any) => {
  const badgeColors = {
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    default: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0">
      <div className="flex-1">
        <p className="font-medium text-gray-900">{label}</p>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
      </div>
      <div className="ml-4">
        {badge ? (
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${badgeColors[badge as keyof typeof badgeColors]}`}>
            {value}
          </span>
        ) : (
          <span className="text-sm font-semibold text-gray-900">{value}</span>
        )}
      </div>
    </div>
  );
};

// Toggle Setting
const ToggleSetting = ({ label, description, enabled }: any) => (
  <div className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0">
    <div className="flex-1">
      <p className="font-medium text-gray-900">{label}</p>
      <p className="text-sm text-gray-600 mt-1">{description}</p>
    </div>
    <div className="ml-4">
      <button
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
          enabled ? 'bg-blue-600' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  </div>
);
