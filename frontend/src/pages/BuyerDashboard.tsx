import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { productsService, type Product } from '../services/products.service';
import { ordersService } from '../services/orders.service';
import { notificationsService, type Notification } from '../services/notifications.service';
import { TrackOrder } from '../components/TrackOrder';

export const BuyerDashboard = () => {
  const { user, logout } = useAuth();
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [message, setMessage] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState<{ orderId: number; shipmentId: number } | null>(null);

  // Fetch products with React Query
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['buyer-products'],
    queryFn: async () => {
      const res = await productsService.getAll();
      return res.data || [];
    },
    staleTime: 30000, // 30 seconds
  });

  // Fetch orders with React Query
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['buyer-orders'],
    queryFn: async () => {
      const res = await ordersService.getMyOrders();
      return res.data || [];
    },
    staleTime: 30000,
  });

  // Fetch OTPs and shipments for confirmed orders in parallel
  const { data: orderData = { otps: {}, shipments: {} } } = useQuery({
    queryKey: ['buyer-order-otps', orders],
    queryFn: async () => {
      const confirmedOrders = orders.filter(
        (order: any) => order.status === 'CONFIRMED' || order.status === 'COMPLETED'
      );

      if (confirmedOrders.length === 0) {
        return { otps: {}, shipments: {} };
      }

      // Fetch all shipments in parallel
      const shipmentPromises = confirmedOrders.map(async (order: any) => {
        try {
          const shipmentRes = await ordersService.getOrderShipment(order.order_id);
          return { orderId: order.order_id, shipment: shipmentRes.data };
        } catch (error) {
          console.error(`Error loading shipment for order ${order.order_id}:`, error);
          return { orderId: order.order_id, shipment: null };
        }
      });

      const shipmentResults = await Promise.all(shipmentPromises);

      // Fetch all OTPs in parallel
      const otpPromises = shipmentResults
        .filter(result => result.shipment)
        .map(async (result) => {
          try {
            const otpRes = await ordersService.getShipmentOTP(result.shipment.shipment_id);
            return {
              orderId: result.orderId,
              shipmentId: result.shipment.shipment_id,
              otp: otpRes.data?.otp_code || null,
            };
          } catch (error) {
            console.error(`Error loading OTP for order ${result.orderId}:`, error);
            return { orderId: result.orderId, shipmentId: result.shipment.shipment_id, otp: null };
          }
        });

      const otpResults = await Promise.all(otpPromises);

      // Build lookup objects
      const otps: { [key: number]: string } = {};
      const shipments: { [key: number]: number } = {};

      otpResults.forEach(result => {
        if (result.otp) {
          otps[result.orderId] = result.otp;
        }
        shipments[result.orderId] = result.shipmentId;
      });

      return { otps, shipments };
    },
    enabled: orders.length > 0,
    staleTime: 30000,
  });

  // Fetch notifications with React Query
  const { data: notifications = [], refetch: refetchNotifications } = useQuery({
    queryKey: ['buyer-notifications'],
    queryFn: async () => {
      const response = await notificationsService.getMyNotifications(10);
      return response.data.data || [];
    },
    staleTime: 30000,
  });

  const loading = productsLoading || ordersLoading;

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await notificationsService.markAsRead(notificationId);
      refetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsService.markAllAsRead();
      refetchNotifications();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const addToCart = (productId: number) => {
    const key = String(productId);
    setCart({ ...cart, [key]: (cart[key] || 0) + 1 });
  };

  const removeFromCart = (productId: number) => {
    const key = String(productId);
    const newCart = { ...cart };
    if (newCart[key] > 1) {
      newCart[key]--;
    } else {
      delete newCart[key];
    }
    setCart(newCart);
  };

  const createOrder = async () => {
    if (Object.keys(cart).length === 0) {
      setMessage('Cart is empty');
      return;
    }

    try {
      const items = Object.entries(cart).map(([productIdStr, quantity]) => {
        const productId = parseInt(productIdStr);
        const product = products.find(p => p.product_id === productId);
        if (!product) {
          throw new Error(`Product ${productId} not found`);
        }
        return {
          productId: productId,
          quantity,
          pricePerUnit: product.price,
        };
      });

      // Get seller from the first product in cart
      const firstProductId = parseInt(Object.keys(cart)[0]);
      const firstProduct = products.find(p => p.product_id === firstProductId);
      
      if (!firstProduct || !firstProduct.seller_user_id) {
        setMessage('No seller found for products');
        return;
      }

      await ordersService.create({ sellerId: firstProduct.seller_user_id, items });
      setMessage('Order created successfully!');
      setCart({});
      // Refetch orders to show the new order
      window.location.reload(); // Simple reload to refresh all data
    } catch (error: any) {
      console.error('Order creation error:', error);
      setMessage(error.response?.data?.error || error.message || 'Failed to create order');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Modern Navbar */}
      <nav className="glass-card border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  FlowTrackr - Buyer
                </h1>
                <p className="text-xs text-gray-500">Welcome back, {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {/* Notifications Bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
                      <h3 className="font-bold text-gray-800">Notifications</h3>
                      {notifications.filter(n => !n.read).length > 0 && (
                        <button
                          onClick={handleMarkAllAsRead}
                          className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <svg className="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        <p className="text-gray-500 text-sm">No notifications yet</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {notifications.map((notif) => (
                          <div
                            key={notif.notification_id}
                            className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                              !notif.read ? 'bg-blue-50' : ''
                            }`}
                            onClick={() => !notif.read && handleMarkAsRead(notif.notification_id)}
                          >
                            <div className="flex items-start space-x-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                notif.type === 'DRIVER_NEARBY' ? 'bg-orange-100' :
                                notif.type === 'TRIP_STARTED' ? 'bg-green-100' :
                                notif.type === 'ORDER_CONFIRMED' ? 'bg-blue-100' :
                                'bg-gray-100'
                              }`}>
                                {notif.type === 'DRIVER_NEARBY' ? (
                                  <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                                  </svg>
                                ) : notif.type === 'TRIP_STARTED' ? (
                                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                  </svg>
                                ) : (
                                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm text-gray-800">{notif.title}</p>
                                <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                                <p className="text-xs text-gray-400 mt-2">
                                  {new Date(notif.created_at).toLocaleString()}
                                </p>
                              </div>
                              {!notif.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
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
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {message && (
          <div className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 py-4 rounded-2xl mb-6 shadow-lg animate-slide-in">
            <div className="flex items-center">
              <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold">{message}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Products Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">Available Products</h2>
              <div className="px-4 py-2 rounded-xl bg-blue-100 text-blue-700 font-semibold">
                {products.length} Products
              </div>
            </div>
            
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center">
                <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Products Available</h3>
                <p className="text-gray-500">There are no products from your mapped sellers yet.</p>
                <p className="text-sm text-gray-400 mt-2">Ask your seller to add products to the catalog.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {products.map((product) => (
                  <div key={product.product_id} className="glass-card rounded-2xl p-6 card-hover animate-fade-in">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">${product.price}</p>
                      </div>
                    </div>
                    <h3 className="font-bold text-lg text-gray-800 mb-2">{product.name}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
                    <button
                      onClick={() => addToCart(product.product_id)}
                      className="w-full btn-primary text-sm"
                    >
                      <span className="flex items-center justify-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add to Cart
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart & Orders Sidebar */}
          <div className="space-y-6">
            {/* Cart */}
            <div className="glass-card rounded-2xl p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">Shopping Cart</h2>
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                  {Object.keys(cart).length}
                </div>
              </div>
              
              {Object.keys(cart).length === 0 ? (
                <div className="text-center py-8">
                  <svg className="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  <p className="text-gray-500 text-sm">Your cart is empty</p>
                </div>
              ) : (
                <>
                  <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                    {Object.entries(cart).map(([productIdStr, quantity]) => {
                      const productId = parseInt(productIdStr);
                      const product = products.find(p => p.product_id === productId);
                      return (
                        <div key={productIdStr} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                          <div className="flex-1">
                            <p className="font-semibold text-sm text-gray-800">{product?.name}</p>
                            <p className="text-xs text-gray-600">
                              ${product?.price} × {quantity} = ${((product?.price || 0) * quantity).toFixed(2)}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => removeFromCart(productId)}
                              className="w-7 h-7 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors flex items-center justify-center"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                              </svg>
                            </button>
                            <button
                              onClick={() => addToCart(productId)}
                              className="w-7 h-7 rounded-lg bg-green-100 text-green-600 hover:bg-green-200 transition-colors flex items-center justify-center"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    onClick={createOrder}
                    className="w-full btn-success"
                  >
                    <span className="flex items-center justify-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Place Order
                    </span>
                  </button>
                </>
              )}
            </div>

            {/* Recent Orders */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Orders</h2>
              {orders.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">No orders yet</p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.order_id} className="p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-sm text-gray-800">#{order.order_id}</p>
                        <span className={`status-badge ${
                          order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                          order.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">Total: ${order.total_amount}</p>
                      
                      {/* Show OTP if available */}
                      {orderData.otps[order.order_id] && (
                        <div className="mt-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-xs font-semibold text-green-800 mb-1">Delivery OTP</p>
                              <p className="text-2xl font-bold text-green-600 tracking-wider">{orderData.otps[order.order_id]}</p>
                            </div>
                            <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                          </div>
                          <p className="text-xs text-green-700 mt-2">Share this code with the driver for delivery verification</p>
                        </div>
                      )}
                      
                      {/* Track Order Button */}
                      {(order.status === 'CONFIRMED' || order.status === 'COMPLETED') && orderData.shipments[order.order_id] && (
                        <button
                          onClick={() => setTrackingOrder({ orderId: order.order_id, shipmentId: orderData.shipments[order.order_id] })}
                          className="mt-3 w-full px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold hover:shadow-lg transition-all duration-200 flex items-center justify-center"
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Track Order
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Track Order Modal */}
      {trackingOrder && (
        <TrackOrder
          orderId={trackingOrder.orderId}
          shipmentId={trackingOrder.shipmentId}
          onClose={() => setTrackingOrder(null)}
        />
      )}
    </div>
  );
};
