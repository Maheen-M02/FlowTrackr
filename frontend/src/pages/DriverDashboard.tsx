import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { shipmentsService, Shipment, DriverStats } from '../services/shipments.service';

export const DriverDashboard = () => {
  const { user, logout } = useAuth();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [stats, setStats] = useState<DriverStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [activeView, setActiveView] = useState<'active' | 'history' | 'tasks'>('active');
  const [locationRequesting, setLocationRequesting] = useState(false);
  const [pendingTripShipmentId, setPendingTripShipmentId] = useState<number | null>(null);

  useEffect(() => {
    loadData();
    // Refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [shipmentsRes, statsRes] = await Promise.all([
        shipmentsService.getAllMyDeliveries(),
        shipmentsService.getStats(),
      ]);
      setShipments(shipmentsRes.data || []);
      setStats(statsRes.data);
      setError('');
    } catch (error: any) {
      console.error('Error loading data:', error);
      // Fallback to active deliveries if all-deliveries endpoint doesn't exist
      try {
        const activeRes = await shipmentsService.getMyDeliveries();
        setShipments(activeRes.data || []);
        setError('');
      } catch (fallbackError) {
        setError('Failed to load deliveries');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStartTrip = async (shipmentId: number) => {
    // Check if shipment is in a valid state to start trip
    const shipment = shipments.find(s => s.shipment_id === shipmentId);
    if (!shipment) {
      setError('Shipment not found. Please refresh the page.');
      return;
    }
    
    // Valid states to start trip: CREATED or ACCEPTED
    if (shipment.status !== 'CREATED' && shipment.status !== 'ACCEPTED') {
      setError(`Cannot start trip - shipment status is ${shipment.status}. Please refresh the page.`);
      loadData(); // Refresh to get latest data
      return;
    }
    
    setPendingTripShipmentId(shipmentId);
    setLocationRequesting(true);
  };

  const confirmStartTripWithLocation = async () => {
    if (!pendingTripShipmentId) return;

    try {
      setMessage('');
      setError('');
      
      // Request driver's current location
      if (!navigator.geolocation) {
        setError('Geolocation is not supported by your browser');
        setLocationRequesting(false);
        return;
      }

      setMessage('Getting your location...');

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const driverLat = position.coords.latitude;
          const driverLng = position.coords.longitude;

          try {
            // Get shipment details first
            const shipment = shipments.find(s => s.shipment_id === pendingTripShipmentId);
            
            // Start trip with driver's current location
            await shipmentsService.startTrip(pendingTripShipmentId, driverLat, driverLng);
            setMessage(`Trip started from your location (${driverLat.toFixed(4)}, ${driverLng.toFixed(4)})`);
            setLocationRequesting(false);
            setPendingTripShipmentId(null);
            loadData(); // Refresh to get latest data

            // Open Google Maps with directions from driver's current location
            if (shipment) {
              const dropLat = shipment.drop_lat || 0;
              const dropLng = shipment.drop_lng || 0;

              // Use driver's current location as origin
              if (dropLat && dropLng) {
                const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${driverLat},${driverLng}&destination=${dropLat},${dropLng}&travelmode=driving`;
                window.open(mapsUrl, '_blank');
              } else {
                // Fallback: use addresses
                const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${driverLat},${driverLng}&destination=${encodeURIComponent(shipment.drop_address)}&travelmode=driving`;
                window.open(mapsUrl, '_blank');
              }
            }
          } catch (error: any) {
            const errorMessage = error.response?.data?.error || 'Failed to start trip';
            setError(errorMessage);
            setLocationRequesting(false);
            setPendingTripShipmentId(null);
            loadData(); // Refresh to get latest data
          }
        },
        (error) => {
          setError(`Location access denied: ${error.message}. Please enable location services to start the trip.`);
          setLocationRequesting(false);
          setPendingTripShipmentId(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to start trip');
      setLocationRequesting(false);
      setPendingTripShipmentId(null);
    }
  };

  const handleCompleteDelivery = async (shipmentId: number) => {
    try {
      setMessage('');
      const response = await shipmentsService.completeDelivery(shipmentId);
      setMessage(response.message || 'Delivery marked as complete. OTP generated.');
      loadData();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to complete delivery');
    }
  };

  const handleFinalCompletion = async (shipmentId: number) => {
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      setMessage('');
      await shipmentsService.updateStatus(shipmentId, 'COMPLETED', otp);
      setMessage('Delivery completed successfully! Payment processed.');
      setSelectedShipment(null);
      setOtp('');
      loadData();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Invalid OTP or completion failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Loading deliveries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50">
      {/* Modern Navbar */}
      <nav className="glass-card border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl gradient-success flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  FlowTrackr - Driver
                </h1>
                <p className="text-xs text-gray-500">Welcome back, {user?.name}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-all duration-200 font-semibold"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-80 flex-shrink-0 space-y-6">
            {/* Navigation */}
            <div className="glass-card rounded-2xl p-4">
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveView('active')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    activeView === 'active'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span className="font-semibold">Active Deliveries</span>
                </button>
                <button
                  onClick={() => setActiveView('history')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    activeView === 'history'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-semibold">Order History</span>
                </button>
                <button
                  onClick={() => setActiveView('tasks')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    activeView === 'tasks'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  <span className="font-semibold">Tasks</span>
                </button>
              </nav>
            </div>

            {/* Stats Cards */}
            {stats && (
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Stats</h3>
                <div className="space-y-4">
            <div className="glass-card rounded-2xl p-6 card-hover">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Total Deliveries</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stats.total}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="glass-card rounded-2xl p-6 card-hover bg-gradient-to-br from-amber-50 to-yellow-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-700 text-sm font-semibold">Pending</p>
                  <p className="text-3xl font-bold text-amber-600 mt-2">{stats.pending}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-200 flex items-center justify-center">
                  <svg className="w-6 h-6 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="glass-card rounded-2xl p-6 card-hover bg-gradient-to-br from-blue-50 to-indigo-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-700 text-sm font-semibold">In Progress</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">{stats.inProgress}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-200 flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="glass-card rounded-2xl p-6 card-hover bg-gradient-to-br from-green-50 to-emerald-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-700 text-sm font-semibold">Completed</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">{stats.completed}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-green-200 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Messages */}
            {message && (
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-4 rounded-2xl mb-6 shadow-lg animate-slide-in">
            <div className="flex items-center">
              <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold">{message}</span>
            </div>
            </div>
            )}

            {error && (
          <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-4 rounded-2xl mb-6 shadow-lg animate-slide-in">
            <div className="flex items-center">
              <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold">{error}</span>
            </div>
            </div>
            )}

            {activeView === 'active' && (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Active Deliveries</h2>
                  <button
                    onClick={loadData}
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all duration-200 font-semibold"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Refresh</span>
                  </button>
                </div>

                {shipments.filter(s => s.status !== 'COMPLETED').length === 0 ? (
                  <div className="glass-card rounded-2xl p-12 text-center">
                    <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No Active Deliveries</h3>
                    <p className="text-gray-500">New deliveries will appear here when assigned</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {shipments.filter(s => s.status !== 'COMPLETED').map((shipment) => (
              <div key={shipment.shipment_id} className="glass-card rounded-2xl p-6 card-hover animate-fade-in">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-bold text-xl text-gray-800">Shipment #{shipment.shipment_id}</p>
                    <p className="text-sm text-gray-600 mt-1">Order #{shipment.order_id}</p>
                  </div>
                  <span className={`status-badge ${
                    shipment.status === 'CREATED' ? 'bg-gray-100 text-gray-700' :
                    shipment.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-700' :
                    shipment.status === 'IN_TRANSIT' ? 'bg-amber-100 text-amber-700' :
                    shipment.status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                    'bg-purple-100 text-purple-700'
                  }`}>
                    {shipment.status}
                  </span>
                </div>

                {/* Addresses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-blue-50 rounded-xl border-l-4 border-blue-500">
                    <div className="flex items-center mb-2">
                      <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p className="text-xs text-blue-700 font-bold uppercase tracking-wide">Pickup Location</p>
                    </div>
                    <p className="text-sm text-gray-700">{shipment.pickup_address}</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-xl border-l-4 border-green-500">
                    <div className="flex items-center mb-2">
                      <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <p className="text-xs text-green-700 font-bold uppercase tracking-wide">Drop-off Location</p>
                    </div>
                    <p className="text-sm text-gray-700">{shipment.drop_address}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  {shipment.status === 'CREATED' && (
                    <button
                      onClick={() => handleStartTrip(shipment.shipment_id)}
                      className="flex-1 btn-primary"
                    >
                      <span className="flex items-center justify-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Start Trip
                      </span>
                    </button>
                  )}

                  {shipment.status === 'IN_TRANSIT' && (
                    <button
                      onClick={() => handleCompleteDelivery(shipment.shipment_id)}
                      className="flex-1 btn-success"
                    >
                      <span className="flex items-center justify-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Mark as Delivered
                      </span>
                    </button>
                  )}

                  {shipment.status === 'DELIVERED' && (
                    <button
                      onClick={() => setSelectedShipment(shipment)}
                      className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                    >
                      <span className="flex items-center justify-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Complete with OTP
                      </span>
                    </button>
                  )}
                </div>

                {/* OTP Modal */}
                {selectedShipment?.shipment_id === shipment.shipment_id && shipment.status === 'DELIVERED' && (
                  <div className="mt-6 p-6 bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-2xl animate-fade-in">
                    <div className="flex items-center mb-4">
                      <div className="w-10 h-10 rounded-xl bg-purple-500 flex items-center justify-center mr-3">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2-2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">Enter Customer OTP</p>
                        <p className="text-sm text-gray-600">Ask the customer for the 6-digit verification code</p>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="w-full px-6 py-4 border-2 border-purple-300 rounded-xl mb-4 text-center text-3xl font-mono tracking-widest focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all"
                      maxLength={6}
                      autoFocus
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleFinalCompletion(shipment.shipment_id)}
                        className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={otp.length !== 6}
                      >
                        <span className="flex items-center justify-center">
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Complete Delivery
                        </span>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedShipment(null);
                          setOtp('');
                          setError('');
                        }}
                        className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 font-semibold transition-all duration-200"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
                    </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Order History View */}
            {activeView === 'history' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Order History</h2>
                {shipments.filter(s => s.status === 'COMPLETED').length === 0 ? (
                  <div className="glass-card rounded-2xl p-12 text-center">
                    <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No Completed Deliveries</h3>
                    <p className="text-gray-500">Completed deliveries will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {shipments.filter(s => s.status === 'COMPLETED').map((shipment) => (
                      <div key={shipment.shipment_id} className="glass-card rounded-2xl p-6 animate-fade-in">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="font-bold text-lg text-gray-800">Shipment #{shipment.shipment_id}</p>
                            <p className="text-sm text-gray-600">Order #{shipment.order_id}</p>
                          </div>
                          <span className="status-badge bg-green-100 text-green-700">COMPLETED</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-500 font-semibold">Pickup</p>
                            <p className="text-gray-700">{shipment.pickup_address}</p>
                          </div>
                          <div>
                            <p className="text-gray-500 font-semibold">Drop-off</p>
                            <p className="text-gray-700">{shipment.drop_address}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tasks View */}
            {activeView === 'tasks' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Today's Tasks</h2>
                <div className="space-y-4">
                  {/* Pending Tasks */}
                  {shipments.filter(s => s.status === 'CREATED').length > 0 && (
                    <div className="glass-card rounded-2xl p-6">
                      <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Pending Start ({shipments.filter(s => s.status === 'CREATED').length})
                      </h3>
                      <ul className="space-y-2">
                        {shipments.filter(s => s.status === 'CREATED').map((shipment) => (
                          <li key={shipment.shipment_id} className="flex items-center p-3 bg-amber-50 rounded-xl">
                            <div className="w-2 h-2 bg-amber-500 rounded-full mr-3"></div>
                            <span className="text-sm text-gray-700">Start trip for Shipment #{shipment.shipment_id}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* In Transit Tasks */}
                  {shipments.filter(s => s.status === 'IN_TRANSIT').length > 0 && (
                    <div className="glass-card rounded-2xl p-6">
                      <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        In Transit ({shipments.filter(s => s.status === 'IN_TRANSIT').length})
                      </h3>
                      <ul className="space-y-2">
                        {shipments.filter(s => s.status === 'IN_TRANSIT').map((shipment) => (
                          <li key={shipment.shipment_id} className="flex items-center p-3 bg-blue-50 rounded-xl">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                            <span className="text-sm text-gray-700">Complete delivery for Shipment #{shipment.shipment_id}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Awaiting OTP Tasks */}
                  {shipments.filter(s => s.status === 'DELIVERED').length > 0 && (
                    <div className="glass-card rounded-2xl p-6">
                      <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Awaiting OTP ({shipments.filter(s => s.status === 'DELIVERED').length})
                      </h3>
                      <ul className="space-y-2">
                        {shipments.filter(s => s.status === 'DELIVERED').map((shipment) => (
                          <li key={shipment.shipment_id} className="flex items-center p-3 bg-purple-50 rounded-xl">
                            <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
                            <span className="text-sm text-gray-700">Enter OTP for Shipment #{shipment.shipment_id}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {shipments.filter(s => s.status !== 'COMPLETED').length === 0 && (
                    <div className="glass-card rounded-2xl p-12 text-center">
                      <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <h3 className="text-xl font-bold text-gray-700 mb-2">All Tasks Complete!</h3>
                      <p className="text-gray-500">Great job! No pending tasks at the moment.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Location Permission Modal */}
      {locationRequesting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl animate-scale-in">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center mx-auto mb-6 animate-pulse">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Location Required</h3>
              <p className="text-gray-600 mb-6">
                We need your current location to start the trip and provide accurate navigation to the delivery destination.
              </p>
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-blue-800">
                  <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Your location will be used only for navigation and tracking during this delivery.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={confirmStartTripWithLocation}
                  className="flex-1 px-6 py-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <span className="flex items-center justify-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Allow & Start Trip
                  </span>
                </button>
                <button
                  onClick={() => {
                    setLocationRequesting(false);
                    setPendingTripShipmentId(null);
                  }}
                  className="px-6 py-4 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 font-semibold transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
