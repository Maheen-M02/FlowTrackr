import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productsService, type Product, type CreateProductRequest } from '../services/products.service';
import { ordersService } from '../services/orders.service';
import { inventoryService } from '../services/inventory.service';
import { LocationPicker } from '../components/LocationPicker';

export const SellerDashboard = () => {
  const { user, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<CreateProductRequest>({
    name: '',
    description: '',
    price: 0,
  });
  const [inventoryQty, setInventoryQty] = useState<number>(100);
  const [message, setMessage] = useState('');
  const [confirmingOrder, setConfirmingOrder] = useState<number | null>(null);
  const [pickupLocation, setPickupLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [dropLocation, setDropLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [locationStep, setLocationStep] = useState<'pickup' | 'drop' | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        productsService.getAll(),
        ordersService.getMyOrders().catch(err => {
          console.error('Orders API error:', err);
          return { data: [] }; // Return empty array if orders fail
        }),
      ]);
      setProducts(productsRes.data || []);
      setOrders(ordersRes.data || []);
    } catch (error: any) {
      console.error('Error loading data:', error);
      setMessage('Error loading data. Some features may not work correctly.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productsService.update(String(editingProduct.product_id), formData);
        setMessage('Product updated successfully!');
      } else {
        // Create product
        const productRes = await productsService.create(formData);
        const newProduct = productRes.data;
        
        // Create inventory for the new product
        try {
          await inventoryService.create({
            productId: newProduct.product_id,
            availableQty: inventoryQty
          });
          setMessage(`Product created successfully with ${inventoryQty} units in stock!`);
        } catch (invError) {
          console.error('Failed to create inventory:', invError);
          setMessage('Product created but inventory setup failed. Please contact support.');
        }
      }
      setShowForm(false);
      setEditingProduct(null);
      setFormData({ name: '', description: '', price: 0 });
      setInventoryQty(100);
      loadData();
    } catch (error: any) {
      setMessage(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await productsService.delete(String(id));
      setMessage('Product deleted successfully!');
      loadData();
    } catch (error: any) {
      setMessage(error.response?.data?.error || 'Delete failed');
    }
  };

  const handleConfirmOrder = async (orderId: number) => {
    // Check if order is still pending
    const order = orders.find(o => o.order_id === orderId);
    if (!order) {
      setMessage('Order not found. Please refresh the page.');
      return;
    }
    
    if (order.status !== 'PENDING') {
      setMessage(`Cannot confirm order - current status is ${order.status}. Please refresh the page.`);
      loadData(); // Refresh to get latest data
      return;
    }
    
    // Start the location selection flow
    setConfirmingOrder(orderId);
    setLocationStep('pickup');
    setPickupLocation(null);
    setDropLocation(null);
  };

  const handlePickupLocationSelect = (lat: number, lng: number, address: string) => {
    setPickupLocation({ lat, lng, address });
    setLocationStep('drop');
  };

  const handleDropLocationSelect = async (lat: number, lng: number, address: string) => {
    setDropLocation({ lat, lng, address });
    
    // Now we have both locations, confirm the order
    if (confirmingOrder && pickupLocation) {
      try {
        await ordersService.confirmOrder(confirmingOrder, {
          pickupLat: pickupLocation.lat,
          pickupLng: pickupLocation.lng,
          pickupAddress: pickupLocation.address,
          dropLat: lat,
          dropLng: lng,
          dropAddress: address,
        });
        setMessage('Order confirmed successfully with locations!');
        setConfirmingOrder(null);
        setLocationStep(null);
        setPickupLocation(null);
        setDropLocation(null);
        loadData(); // Refresh to get latest data
      } catch (error: any) {
        console.error('Confirm order error:', error);
        const errorMessage = error.response?.data?.error || error.message || 'Confirm failed';
        setMessage(errorMessage);
        setConfirmingOrder(null);
        setLocationStep(null);
        setPickupLocation(null);
        setDropLocation(null);
        loadData(); // Refresh to get latest data
      }
    }
  };

  const handleCancelLocationSelection = () => {
    setConfirmingOrder(null);
    setLocationStep(null);
    setPickupLocation(null);
    setDropLocation(null);
  };

  const handleRejectOrder = async (orderId: number) => {
    // Check if order is still pending
    const order = orders.find(o => o.order_id === orderId);
    if (!order) {
      setMessage('Order not found. Please refresh the page.');
      return;
    }
    
    if (order.status !== 'PENDING') {
      setMessage(`Cannot reject order - current status is ${order.status}. Please refresh the page.`);
      loadData(); // Refresh to get latest data
      return;
    }
    
    if (!confirm('Are you sure you want to reject this order?')) return;
    
    try {
      await ordersService.rejectOrder(orderId);
      setMessage('Order rejected successfully!');
      loadData();
    } catch (error: any) {
      console.error('Reject order error:', error);
      setMessage(error.response?.data?.error || error.message || 'Reject failed');
      loadData(); // Refresh to get latest data
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
      {/* Location Selection Modal */}
      {confirmingOrder && locationStep && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-8 max-w-4xl w-full my-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-800">
                  {locationStep === 'pickup' ? 'Select Pickup Location' : 'Select Delivery Location'}
                </h2>
                <p className="text-gray-600">Order #{confirmingOrder}</p>
              </div>
              <button
                onClick={handleCancelLocationSelection}
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {pickupLocation && locationStep === 'drop' && (
              <div className="mb-6 p-4 bg-green-50 rounded-xl border border-green-200">
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div>
                    <p className="font-semibold text-green-800">Pickup location set</p>
                    <p className="text-sm text-green-700">{pickupLocation.address}</p>
                  </div>
                </div>
              </div>
            )}

            {locationStep === 'pickup' ? (
              <LocationPicker
                onLocationSelect={handlePickupLocationSelect}
                title="Where should the driver pick up the order?"
              />
            ) : (
              <LocationPicker
                onLocationSelect={handleDropLocationSelect}
                title="Where should the driver deliver the order?"
              />
            )}
          </div>
        </div>
      )}

      {/* Modern Navbar */}
      <nav className="glass-card border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  FlowTrackr - Seller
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
        {message && (
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-4 rounded-2xl mb-6 shadow-lg animate-slide-in">
            <div className="flex items-center">
              <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold">{message}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">My Products</h2>
              <button
                onClick={() => {
                  setShowForm(!showForm);
                  setEditingProduct(null);
                  setFormData({ name: '', description: '', price: 0 });
                }}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold transition-all duration-200 ${
                  showForm 
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                    : 'btn-primary'
                }`}
              >
                {showForm ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Cancel</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>Add Product</span>
                  </>
                )}
              </button>
            </div>

            {showForm && (
              <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 mb-6 animate-fade-in">
                <h3 className="text-lg font-bold text-gray-800 mb-4">
                  {editingProduct ? 'Edit Product' : 'New Product'}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-2">Product Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input-field"
                      placeholder="Enter product name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field"
                      rows={3}
                      placeholder="Describe your product (min 10 characters)"
                      required
                      minLength={10}
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-2">Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                      className="input-field"
                      placeholder="0.00"
                      required
                    />
                  </div>
                  {!editingProduct && (
                    <div>
                      <label className="block text-gray-700 text-sm font-semibold mb-2">
                        Initial Stock Quantity
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={inventoryQty}
                        onChange={(e) => setInventoryQty(parseInt(e.target.value) || 0)}
                        className="input-field"
                        required
                        placeholder="e.g., 100"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        How many units are available for sale
                      </p>
                    </div>
                  )}
                  <button
                    type="submit"
                    className="w-full btn-success"
                  >
                    <span className="flex items-center justify-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {editingProduct ? 'Update Product' : 'Create Product'}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {products.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center">
                <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Products Yet</h3>
                <p className="text-gray-500">Click "Add Product" to create your first product listing.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {products.map((product) => (
                  <div key={product.product_id} className="glass-card rounded-2xl p-6 card-hover animate-fade-in">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-800">{product.name}</h3>
                        <p className="text-gray-600 text-sm mt-2 line-clamp-2">{product.description}</p>
                      </div>
                      <div className="ml-4">
                        <p className="text-2xl font-bold text-purple-600">${product.price}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleEdit(product)}
                        className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 transition-all duration-200 font-semibold"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(product.product_id)}
                        className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-all duration-200 font-semibold"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Pending Orders</h2>
              {orders.filter(o => o.status === 'PENDING').length === 0 ? (
                <div className="text-center py-8">
                  <svg className="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="text-gray-500 text-sm">No pending orders</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders
                    .filter(o => o.status === 'PENDING')
                    .map((order) => (
                      <div key={order.order_id} className="p-4 bg-amber-50 rounded-xl border border-amber-200 animate-fade-in">
                        <div className="flex items-center justify-between mb-3">
                          <p className="font-bold text-gray-800">Order #{order.order_id}</p>
                          <p className="text-lg font-bold text-purple-600">${order.total_amount}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleConfirmOrder(order.order_id)}
                            className="flex-1 btn-success text-sm"
                          >
                            <span className="flex items-center justify-center">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              Confirm
                            </span>
                          </button>
                          <button
                            onClick={() => handleRejectOrder(order.order_id)}
                            className="flex-1 btn-danger text-sm"
                          >
                            <span className="flex items-center justify-center">
                              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              Reject
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Order History</h2>
              {orders.length === 0 ? (
                <div className="text-center py-8">
                  <svg className="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="text-gray-500 text-sm">No orders yet</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {orders.map((order) => (
                    <div key={order.order_id} className="p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-sm text-gray-800">Order #{order.order_id}</p>
                        <span className={`status-badge ${
                          order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                          order.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600">Total: ${order.total_amount}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
