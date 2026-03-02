import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/admin.service';

export const AdminFinancials = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadFinancials();
  }, []);

  const loadFinancials = async () => {
    try {
      setLoading(true);
      const data = await adminService.getDashboard();
      setMetrics(data);
    } catch (err) {
      console.error('Failed to load financials:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading financials...</p>
        </div>
      </div>
    );
  }

  const totalRevenue = metrics?.totalRevenue || 0;
  const totalCOD = metrics?.totalCOD || 0;
  const onlinePayments = totalRevenue - totalCOD;
  const platformFee = totalRevenue * 0.05; // 5% platform fee
  const netRevenue = totalRevenue - platformFee;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Financial Dashboard</h1>
              <p className="text-sm text-gray-600">Revenue and payment analytics</p>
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
        {/* Revenue Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <RevenueCard
            title="Total Revenue"
            value={`₹${totalRevenue.toLocaleString()}`}
            icon="💰"
            color="purple"
          />
          <RevenueCard
            title="Online Payments"
            value={`₹${onlinePayments.toLocaleString()}`}
            icon="💳"
            color="blue"
          />
          <RevenueCard
            title="COD Collected"
            value={`₹${totalCOD.toLocaleString()}`}
            icon="💵"
            color="green"
          />
          <RevenueCard
            title="Platform Fee (5%)"
            value={`₹${platformFee.toLocaleString()}`}
            icon="📊"
            color="orange"
          />
        </div>

        {/* Payment Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Payment Methods */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h3>
            <div className="space-y-4">
              <PaymentMethodRow
                method="Cash on Delivery"
                amount={totalCOD}
                percentage={Math.round((totalCOD / totalRevenue) * 100)}
                color="green"
              />
              <PaymentMethodRow
                method="Online Payment"
                amount={onlinePayments}
                percentage={Math.round((onlinePayments / totalRevenue) * 100)}
                color="blue"
              />
            </div>
          </div>

          {/* Revenue Breakdown */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Breakdown</h3>
            <div className="space-y-4">
              <BreakdownRow label="Gross Revenue" value={totalRevenue} color="gray" />
              <BreakdownRow label="Platform Fee (5%)" value={-platformFee} color="red" />
              <div className="border-t pt-4">
                <BreakdownRow label="Net Revenue" value={netRevenue} color="green" bold />
              </div>
            </div>
          </div>
        </div>

        {/* Transaction Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Total Orders"
            value={metrics?.totalOrders || 0}
            subtitle="All time"
            icon="📦"
          />
          <StatCard
            title="Average Order Value"
            value={`₹${Math.round(totalRevenue / (metrics?.totalOrders || 1))}`}
            subtitle="Per order"
            icon="💎"
          />
          <StatCard
            title="Completed Shipments"
            value={metrics?.completedShipments || 0}
            subtitle="Successfully delivered"
            icon="✅"
          />
        </div>

        {/* Financial Summary */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <SummaryItem
              label="Total Users"
              value={metrics?.totalUsers || 0}
              icon="👥"
            />
            <SummaryItem
              label="Active Sellers"
              value={metrics?.totalSellers || 0}
              icon="🏪"
            />
            <SummaryItem
              label="Active Drivers"
              value={metrics?.totalDrivers || 0}
              icon="🚗"
            />
            <SummaryItem
              label="Pending Orders"
              value={metrics?.pendingOrders || 0}
              icon="⏳"
            />
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent High-Value Transactions</h3>
          <div className="space-y-3">
            <TransactionRow
              orderId="1234"
              amount={5500}
              method="Online"
              status="Completed"
              date="2024-03-01"
            />
            <TransactionRow
              orderId="1235"
              amount={4200}
              method="COD"
              status="Pending"
              date="2024-03-01"
            />
            <TransactionRow
              orderId="1236"
              amount={3800}
              method="Online"
              status="Completed"
              date="2024-03-01"
            />
          </div>
        </div>
      </main>
    </div>
  );
};

// Revenue Card
const RevenueCard = ({ title, value, icon, color }: any) => {
  const colors = {
    purple: 'bg-purple-50 border-purple-200',
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    orange: 'bg-orange-50 border-orange-200',
  };

  return (
    <div className={`border-2 rounded-lg p-6 ${colors[color as keyof typeof colors]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-3xl">{icon}</span>
      </div>
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
};

// Payment Method Row
const PaymentMethodRow = ({ method, amount, percentage, color }: any) => {
  const colors = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{method}</span>
        <span className="text-sm font-semibold text-gray-900">₹{amount.toLocaleString()}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${colors[color as keyof typeof colors]}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <p className="text-xs text-gray-500 mt-1">{percentage}% of total</p>
    </div>
  );
};

// Breakdown Row
const BreakdownRow = ({ label, value, color, bold }: any) => {
  const textColor = color === 'red' ? 'text-red-600' : color === 'green' ? 'text-green-600' : 'text-gray-900';
  const fontWeight = bold ? 'font-bold text-lg' : 'font-medium';

  return (
    <div className="flex items-center justify-between">
      <span className={`${fontWeight} text-gray-700`}>{label}</span>
      <span className={`${fontWeight} ${textColor}`}>
        {value < 0 ? '-' : ''}₹{Math.abs(value).toLocaleString()}
      </span>
    </div>
  );
};

// Stat Card
const StatCard = ({ title, value, subtitle, icon }: any) => (
  <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
    <div className="flex items-center justify-between mb-2">
      <span className="text-3xl">{icon}</span>
    </div>
    <p className="text-sm text-gray-600 mb-1">{title}</p>
    <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
    <p className="text-xs text-gray-500">{subtitle}</p>
  </div>
);

// Summary Item
const SummaryItem = ({ label, value, icon }: any) => (
  <div className="flex items-center gap-3">
    <span className="text-2xl">{icon}</span>
    <div>
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

// Transaction Row
const TransactionRow = ({ orderId, amount, method, status, date }: any) => {
  const statusColors = {
    Completed: 'bg-green-100 text-green-800',
    Pending: 'bg-yellow-100 text-yellow-800',
  };

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-4">
        <div>
          <p className="font-medium text-gray-900">Order #{orderId}</p>
          <p className="text-sm text-gray-500">{date}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">{method}</span>
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[status as keyof typeof statusColors]}`}>
          {status}
        </span>
        <span className="font-bold text-gray-900">₹{amount.toLocaleString()}</span>
      </div>
    </div>
  );
};
