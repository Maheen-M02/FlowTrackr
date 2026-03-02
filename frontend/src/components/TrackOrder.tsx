import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons for different markers
const driverIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill="#3B82F6" stroke="white" stroke-width="3"/>
      <path d="M20 10 L20 30 M10 20 L30 20" stroke="white" stroke-width="3" stroke-linecap="round"/>
    </svg>
  `),
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20]
});

const pickupIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="35" height="45" viewBox="0 0 35 45">
      <path d="M17.5 0 C7.8 0 0 7.8 0 17.5 C0 30.6 17.5 45 17.5 45 S35 30.6 35 17.5 C35 7.8 27.2 0 17.5 0 Z" fill="#10B981"/>
      <circle cx="17.5" cy="17.5" r="8" fill="white"/>
    </svg>
  `),
  iconSize: [35, 45],
  iconAnchor: [17.5, 45],
  popupAnchor: [0, -45]
});

const deliveryIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="35" height="45" viewBox="0 0 35 45">
      <path d="M17.5 0 C7.8 0 0 7.8 0 17.5 C0 30.6 17.5 45 17.5 45 S35 30.6 35 17.5 C35 7.8 27.2 0 17.5 0 Z" fill="#EF4444"/>
      <circle cx="17.5" cy="17.5" r="8" fill="white"/>
    </svg>
  `),
  iconSize: [35, 45],
  iconAnchor: [17.5, 45],
  popupAnchor: [0, -45]
});

interface TrackOrderProps {
  orderId: number;
  shipmentId: number;
  onClose: () => void;
}

interface ShipmentDetails {
  shipment_id: number;
  status: string;
  pickup_address: string;
  drop_address: string;
  pickup_lat?: number;
  pickup_lng?: number;
  drop_lat?: number;
  drop_lng?: number;
  driver_current_lat?: number;
  driver_current_lng?: number;
  driver_name?: string;
  vehicle_number?: string;
}

export const TrackOrder = ({ orderId, shipmentId, onClose }: TrackOrderProps) => {
  const [shipment, setShipment] = useState<ShipmentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadShipmentDetails();
    // Refresh every 10 seconds for real-time updates
    const interval = setInterval(loadShipmentDetails, 10000);
    return () => clearInterval(interval);
  }, [shipmentId]);

  const loadShipmentDetails = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/v1/shipments/${shipmentId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setShipment(data.data);
      } else {
        setError('Failed to load shipment details');
      }
    } catch (err) {
      console.error('Error loading shipment:', err);
      setError('Failed to load shipment details');
    } finally {
      setLoading(false);
    }
  };

  const openInGoogleMaps = () => {
    if (shipment && shipment.drop_lat && shipment.drop_lng) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${shipment.drop_lat},${shipment.drop_lng}&travelmode=driving`;
      window.open(url, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-3xl p-8 max-w-2xl w-full mx-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p>Loading tracking information...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-3xl p-8 max-w-2xl w-full mx-4">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error || 'Shipment not found'}</p>
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CREATED': return 'bg-yellow-100 text-yellow-700';
      case 'IN_TRANSIT': return 'bg-blue-100 text-blue-700';
      case 'DELIVERED': return 'bg-purple-100 text-purple-700';
      case 'COMPLETED': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'CREATED': return 'Waiting for driver to start';
      case 'IN_TRANSIT': return 'On the way to you!';
      case 'DELIVERED': return 'Delivered - Awaiting confirmation';
      case 'COMPLETED': return 'Delivery completed';
      default: return status;
    }
  };

  // Calculate map center and bounds
  const hasLocationData = shipment.pickup_lat && shipment.pickup_lng && shipment.drop_lat && shipment.drop_lng;
  
  // Show map for IN_TRANSIT and DELIVERED statuses (not just waiting)
  const shouldShowMap = hasLocationData && (shipment.status === 'IN_TRANSIT' || shipment.status === 'DELIVERED' || shipment.status === 'COMPLETED');
  
  const mapCenter: [number, number] = hasLocationData 
    ? [(shipment.pickup_lat! + shipment.drop_lat!) / 2, (shipment.pickup_lng! + shipment.drop_lng!) / 2]
    : [40.7128, -74.0060]; // Default to NYC

  // Route line coordinates
  const routeCoordinates: [number, number][] = [];
  if (hasLocationData) {
    if (shipment.pickup_lat && shipment.pickup_lng) {
      routeCoordinates.push([shipment.pickup_lat, shipment.pickup_lng]);
    }
    if (shipment.driver_current_lat && shipment.driver_current_lng) {
      routeCoordinates.push([shipment.driver_current_lat, shipment.driver_current_lng]);
    }
    if (shipment.drop_lat && shipment.drop_lng) {
      routeCoordinates.push([shipment.drop_lat, shipment.drop_lng]);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl p-8 max-w-6xl w-full my-8 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Track Your Order</h2>
            <p className="text-gray-600">Order #{orderId} • Shipment #{shipmentId}</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Status Badge */}
        <div className="mb-6">
          <span className={`inline-block px-6 py-3 rounded-2xl font-semibold text-lg ${getStatusColor(shipment.status)}`}>
            {getStatusText(shipment.status)}
          </span>
        </div>

        {/* Map Container */}
        <div className="mb-6 rounded-2xl overflow-hidden border-2 border-gray-200 shadow-lg">
          <div style={{ height: '400px', width: '100%' }}>
            {shouldShowMap ? (
              <MapContainer
                center={mapCenter}
                zoom={12}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={false}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {/* Pickup Location Marker */}
                {shipment.pickup_lat && shipment.pickup_lng && (
                  <Marker position={[shipment.pickup_lat, shipment.pickup_lng]} icon={pickupIcon}>
                    <Popup>
                      <div className="text-center">
                        <p className="font-bold text-green-600">Pickup Location</p>
                        <p className="text-sm">{shipment.pickup_address}</p>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {/* Driver Current Location Marker */}
                {shipment.driver_current_lat && shipment.driver_current_lng && (
                  <Marker position={[shipment.driver_current_lat, shipment.driver_current_lng]} icon={driverIcon}>
                    <Popup>
                      <div className="text-center">
                        <p className="font-bold text-blue-600">Driver Location</p>
                        <p className="text-sm">{shipment.driver_name || 'Driver'}</p>
                        <p className="text-xs text-gray-600">{shipment.vehicle_number || ''}</p>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {/* Delivery Location Marker */}
                {shipment.drop_lat && shipment.drop_lng && (
                  <Marker position={[shipment.drop_lat, shipment.drop_lng]} icon={deliveryIcon}>
                    <Popup>
                      <div className="text-center">
                        <p className="font-bold text-red-600">Delivery Location</p>
                        <p className="text-sm">{shipment.drop_address}</p>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {/* Route Line */}
                {routeCoordinates.length >= 2 && (
                  <Polyline
                    positions={routeCoordinates}
                    color="#3B82F6"
                    weight={4}
                    opacity={0.7}
                    dashArray="10, 10"
                  />
                )}
              </MapContainer>
            ) : (
              <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-50 to-purple-50">
                <div className="text-center p-8">
                  <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  <p className="text-gray-600 font-medium">Map will be available once driver starts the trip</p>
                  <p className="text-sm text-gray-500 mt-2">Waiting for driver to begin delivery...</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Delivery Details */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Pickup */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-start">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center mr-4 flex-shrink-0">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Pickup Location</p>
                <p className="font-semibold text-gray-800">{shipment.pickup_address}</p>
                {shipment.pickup_lat && shipment.pickup_lng && (
                  <p className="text-xs text-gray-500 mt-1">
                    {shipment.pickup_lat.toFixed(6)}, {shipment.pickup_lng.toFixed(6)}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Delivery */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-start">
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mr-4 flex-shrink-0">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Delivery Location</p>
                <p className="font-semibold text-gray-800">{shipment.drop_address}</p>
                {shipment.drop_lat && shipment.drop_lng && (
                  <p className="text-xs text-gray-500 mt-1">
                    {shipment.drop_lat.toFixed(6)}, {shipment.drop_lng.toFixed(6)}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Driver Info */}
        {shipment.driver_name && (
          <div className="glass-card rounded-2xl p-6 mb-6">
            <div className="flex items-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center mr-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600">Your Driver</p>
                <p className="text-xl font-bold text-gray-800">{shipment.driver_name}</p>
                {shipment.vehicle_number && (
                  <p className="text-gray-600">Vehicle: {shipment.vehicle_number}</p>
                )}
              </div>
              {shipment.status === 'IN_TRANSIT' && (
                <div className="flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  On the way
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-4">
          {shipment.drop_lat && shipment.drop_lng && (
            <button
              onClick={openInGoogleMaps}
              className="flex-1 px-6 py-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <span className="flex items-center justify-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                Open in Google Maps
              </span>
            </button>
          )}
          <button
            onClick={onClose}
            className="px-6 py-4 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 font-semibold transition-all duration-200"
          >
            Close
          </button>
        </div>

        {/* Auto-refresh indicator */}
        <p className="text-center text-sm text-gray-500 mt-4">
          <svg className="w-4 h-4 inline mr-1 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Auto-updating every 10 seconds
        </p>
      </div>
    </div>
  );
};
