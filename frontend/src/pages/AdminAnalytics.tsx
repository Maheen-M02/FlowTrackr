import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '../services/admin.service';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export const AdminAnalytics = () => {
  const navigate = useNavigate();

  // Use React Query with same cache key as AdminDashboard for data sharing
  const { data: metrics, isLoading: loading } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: () => adminService.getDashboard(),
    staleTime: 30000, // Data is fresh for 30 seconds
    gcTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Generate sample data for charts (in production, this would come from API)
  const orderTrendData = [
    { month: 'Jan', orders: 12, revenue: 15000 },
    { month: 'Feb', orders: 19, revenue: 22000 },
    { month: 'Mar', orders: 15, revenue: 18000 },
    { month: 'Apr', orders: 25, revenue: 28000 },
    { month: 'May', orders: 22, revenue: 25000 },
    { month: 'Jun', orders: 30, revenue: 35000 },
  ];

  const userDistributionData = [
    { name: 'Buyers', value: metrics?.totalBuyers || 0, color: '#3B82F6' },
    { name: 'Sellers', value: metrics?.totalSellers || 0, color: '#10B981' },
    { name: 'Drivers', value: metrics?.totalDrivers || 0, color: '#F59E0B' },
  ];

  const shipmentStatusData = [
    { status: 'Pending', count: metrics?.pendingOrders || 0 },
    { status: 'In Transit', count: metrics?.activeShipments || 0 },
    { status: 'Delivered', count: metrics?.completedShipments || 0 },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Analytics & Insights</h1>
              <p className="text-sm text-gray-600">Platform performance metrics</p>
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
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Users"
            value={metrics?.totalUsers || 0}
            change="+12%"
            trend="up"
            icon="👥"
          />
          <MetricCard
            title="Total Orders"
            value={metrics?.totalOrders || 0}
            change="+8%"
            trend="up"
            icon="📦"
          />
          <MetricCard
            title="Active Shipments"
            value={metrics?.activeShipments || 0}
            change="-3%"
            trend="down"
            icon="🚚"
          />
          <MetricCard
            title="Revenue"
            value={`₹${(metrics?.totalRevenue || 0).toLocaleString()}`}
            change="+15%"
            trend="up"
            icon="💰"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Order Trends */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Trends (Last 6 Months)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={orderTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="orders" stroke="#3B82F6" strokeWidth={2} name="Orders" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Revenue Trends */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trends (Last 6 Months)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={orderTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: any) => `₹${(value || 0).toLocaleString()}`} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} name="Revenue (₹)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Additional Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* User Distribution Pie Chart */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={userDistributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry: any) => `${entry.name}: ${((entry.percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {userDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Shipment Status Bar Chart */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipment Status</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={shipmentStatusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8B5CF6" name="Shipments" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <PerformanceCard
            title="Order Completion Rate"
            value="87%"
            description="Orders successfully delivered"
            color="green"
          />
          <PerformanceCard
            title="Average Delivery Time"
            value="2.3 days"
            description="From order to delivery"
            color="blue"
          />
          <PerformanceCard
            title="Customer Satisfaction"
            value="4.5/5"
            description="Based on feedback"
            color="yellow"
          />
        </div>

        {/* User Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Distribution</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <UserDistCard
              role="Buyers"
              count={metrics?.totalBuyers || 0}
              percentage={Math.round(((metrics?.totalBuyers || 0) / (metrics?.totalUsers || 1)) * 100)}
              color="blue"
            />
            <UserDistCard
              role="Sellers"
              count={metrics?.totalSellers || 0}
              percentage={Math.round(((metrics?.totalSellers || 0) / (metrics?.totalUsers || 1)) * 100)}
              color="green"
            />
            <UserDistCard
              role="Drivers"
              count={metrics?.totalDrivers || 0}
              percentage={Math.round(((metrics?.totalDrivers || 0) / (metrics?.totalUsers || 1)) * 100)}
              color="orange"
            />
          </div>
        </div>

        {/* Top Performers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Sellers */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Sellers</h3>
            <div className="space-y-3">
              <TopPerformerRow rank={1} name="Seller A" value="₹45,000" />
              <TopPerformerRow rank={2} name="Seller B" value="₹38,500" />
              <TopPerformerRow rank={3} name="Seller C" value="₹32,000" />
            </div>
          </div>

          {/* Top Drivers */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Drivers</h3>
            <div className="space-y-3">
              <TopPerformerRow rank={1} name="Driver X" value="45 deliveries" />
              <TopPerformerRow rank={2} name="Driver Y" value="38 deliveries" />
              <TopPerformerRow rank={3} name="Driver Z" value="32 deliveries" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// Metric Card with Trend
const MetricCard = ({ title, value, change, trend, icon }: any) => (
  <div className="bg-white rounded-lg shadow-md p-6">
    <div className="flex items-center justify-between mb-2">
      <span className="text-3xl">{icon}</span>
      <span className={`text-sm font-semibold ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
        {change}
      </span>
    </div>
    <p className="text-sm text-gray-600 mb-1">{title}</p>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
  </div>
);

// Performance Card
const PerformanceCard = ({ title, value, description, color }: any) => {
  const colors = {
    green: 'bg-green-50 text-green-700 border-green-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    yellow: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  };

  return (
    <div className={`border-2 rounded-lg p-6 ${colors[color as keyof typeof colors]}`}>
      <p className="text-sm font-medium mb-2">{title}</p>
      <p className="text-3xl font-bold mb-1">{value}</p>
      <p className="text-xs opacity-75">{description}</p>
    </div>
  );
};

// User Distribution Card
const UserDistCard = ({ role, count, percentage, color }: any) => {
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
  };

  return (
    <div className="text-center">
      <p className="text-sm text-gray-600 mb-2">{role}</p>
      <p className="text-3xl font-bold text-gray-900 mb-2">{count}</p>
      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
        <div
          className={`h-2 rounded-full ${colors[color as keyof typeof colors]}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <p className="text-xs text-gray-500">{percentage}% of total users</p>
    </div>
  );
};

// Top Performer Row
const TopPerformerRow = ({ rank, name, value }: any) => (
  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
    <div className="flex items-center gap-3">
      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">
        {rank}
      </span>
      <span className="font-medium text-gray-900">{name}</span>
    </div>
    <span className="text-sm font-semibold text-gray-700">{value}</span>
  </div>
);
