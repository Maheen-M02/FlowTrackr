import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '../services/admin.service';
import { useAuth } from '../context/AuthContext';

export const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Use React Query for data fetching with automatic caching
  const { data: metrics, isLoading: loading, error, refetch } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: () => adminService.getDashboard(),
    staleTime: 30000, // Data is fresh for 30 seconds
    gcTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    const errorMessage = (error as any)?.response?.data?.error || (error as Error)?.message || 'Failed to load dashboard';
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md">
          <div className="text-red-600 text-center">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="text-xl font-semibold mb-2">Error Loading Dashboard</h2>
            <p className="text-gray-600 mb-4">{errorMessage}</p>
            <button
              onClick={() => refetch()}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">FlowTrackr - Admin</h1>
              <p className="text-sm text-gray-600">Platform Overview & Management</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/admin/analytics')}
                className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
              >
                Analytics
              </button>
              <button
                onClick={() => navigate('/admin/financials')}
                className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
              >
                Financials
              </button>
              <button
                onClick={() => navigate('/admin/users')}
                className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
              >
                Users
              </button>
              <button
                onClick={() => navigate('/admin/settings')}
                className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
              >
                Settings
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <MetricCard
            title="Total Users"
            value={metrics?.totalUsers || 0}
            icon="👥"
            color="blue"
          />
          
          {/* Total Orders */}
          <MetricCard
            title="Total Orders"
            value={metrics?.totalOrders || 0}
            icon="📦"
            color="green"
          />
          
          {/* Active Shipments */}
          <MetricCard
            title="Active Shipments"
            value={metrics?.activeShipments || 0}
            icon="🚚"
            color="yellow"
          />
          
          {/* Total Revenue */}
          <MetricCard
            title="Total Revenue"
            value={`₹${(metrics?.totalRevenue || 0).toLocaleString()}`}
            icon="💰"
            color="purple"
          />
        </div>

        {/* User Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <UserTypeCard
            title="Buyers"
            count={metrics?.totalBuyers || 0}
            icon="🛒"
            color="blue"
          />
          <UserTypeCard
            title="Sellers"
            count={metrics?.totalSellers || 0}
            icon="🏪"
            color="green"
          />
          <UserTypeCard
            title="Drivers"
            count={metrics?.totalDrivers || 0}
            icon="🚗"
            color="orange"
          />
        </div>

        {/* Order & Shipment Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Orders Status */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status</h3>
            <div className="space-y-3">
              <StatusRow
                label="Pending Orders"
                value={metrics?.pendingOrders || 0}
                color="yellow"
              />
              <StatusRow
                label="Total Orders"
                value={metrics?.totalOrders || 0}
                color="blue"
              />
            </div>
          </div>

          {/* Shipments Status */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipment Status</h3>
            <div className="space-y-3">
              <StatusRow
                label="Active Shipments"
                value={metrics?.activeShipments || 0}
                color="yellow"
              />
              <StatusRow
                label="Completed Shipments"
                value={metrics?.completedShipments || 0}
                color="green"
              />
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-purple-600">
                  ₹{(metrics?.totalRevenue || 0).toLocaleString()}
                </p>
              </div>
              <span className="text-4xl">💵</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">COD Collected</p>
                <p className="text-2xl font-bold text-green-600">
                  ₹{(metrics?.totalCOD || 0).toLocaleString()}
                </p>
              </div>
              <span className="text-4xl">💸</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionCard
              title="User Management"
              description="Manage platform users"
              icon="👥"
              onClick={() => navigate('/admin/users')}
            />
            <QuickActionCard
              title="View Orders"
              description="Monitor all orders"
              icon="📦"
              onClick={() => navigate('/admin/orders')}
            />
            <QuickActionCard
              title="Track Shipments"
              description="Monitor deliveries"
              icon="🚚"
              onClick={() => navigate('/admin/shipments')}
            />
            <QuickActionCard
              title="Audit Logs"
              description="View system logs"
              icon="📋"
              onClick={() => navigate('/admin/logs')}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

// Quick Action Card Component
const QuickActionCard = ({ title, description, icon, onClick }: { title: string; description: string; icon: string; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition cursor-pointer"
  >
    <span className="text-4xl mb-2">{icon}</span>
    <p className="font-semibold text-gray-900 text-center">{title}</p>
    <p className="text-xs text-gray-600 text-center mt-1">{description}</p>
  </button>
);

// Metric Card Component
const MetricCard = ({ title, value, icon, color }: { title: string; value: number | string; icon: string; color: string }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`text-4xl p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

// User Type Card Component
const UserTypeCard = ({ title, count, icon, color }: { title: string; count: number; icon: string; color: string }) => {
  const colorClasses = {
    blue: 'border-blue-200 bg-blue-50',
    green: 'border-green-200 bg-green-50',
    orange: 'border-orange-200 bg-orange-50',
  };

  return (
    <div className={`border-2 rounded-lg p-6 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{count}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  );
};

// Status Row Component
const StatusRow = ({ label, value, color }: { label: string; value: number; color: string }) => {
  const colorClasses = {
    yellow: 'bg-yellow-100 text-yellow-800',
    blue: 'bg-blue-100 text-blue-800',
    green: 'bg-green-100 text-green-800',
  };

  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-700">{label}</span>
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${colorClasses[color as keyof typeof colorClasses]}`}>
        {value}
      </span>
    </div>
  );
};
