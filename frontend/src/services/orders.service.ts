import axios from 'axios';

const API_URL = 'http://localhost:3001/api/v1';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const ordersService = {
  create: async (orderData: { sellerId: string; items: any[] }) => {
    const response = await axios.post(`${API_URL}/orders`, orderData, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  getMyOrders: async () => {
    const response = await axios.get(`${API_URL}/orders`, {
      headers: getAuthHeader(),
    });
    return response.data;
  },

  confirmOrder: async (orderId: number, locationData?: {
    pickupLat: number;
    pickupLng: number;
    pickupAddress: string;
    dropLat: number;
    dropLng: number;
    dropAddress: string;
  }) => {
    const response = await axios.post(
      `${API_URL}/orders/${orderId}/confirm`,
      locationData || {},
      { headers: getAuthHeader() }
    );
    return response.data;
  },

  rejectOrder: async (orderId: number) => {
    const response = await axios.post(
      `${API_URL}/orders/${orderId}/reject`,
      {},
      { headers: getAuthHeader() }
    );
    return response.data;
  },

  getOrderShipment: async (orderId: number) => {
    try {
      // Get shipment by order ID - we'll need to add this endpoint or use existing one
      const response = await axios.get(`${API_URL}/orders/${orderId}/shipment`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return { data: null }; // No shipment yet
      }
      throw error;
    }
  },

  getShipmentOTP: async (shipmentId: number) => {
    try {
      const response = await axios.get(`${API_URL}/shipments/${shipmentId}/otp`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return { data: null }; // No OTP yet
      }
      throw error;
    }
  },
};
