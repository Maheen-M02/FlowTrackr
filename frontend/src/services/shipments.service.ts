import api from './api';

export interface Shipment {
  shipment_id: number;
  order_id: number;
  driver_id: number;
  pickup_address: string;
  drop_address: string;
  pickup_lat: number;
  pickup_lng: number;
  drop_lat: number;
  drop_lng: number;
  status: 'CREATED' | 'ACCEPTED' | 'IN_TRANSIT' | 'DELIVERED' | 'COMPLETED';
  created_at: string;
  updated_at: string;
}

export interface DriverStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
}

export const shipmentsService = {
  // Get my active deliveries
  getMyDeliveries: async (): Promise<{ success: boolean; data: Shipment[] }> => {
    const response = await api.get('/shipments/driver/my-deliveries');
    return response.data;
  },

  // Get all my deliveries (including completed)
  getAllMyDeliveries: async (): Promise<{ success: boolean; data: Shipment[] }> => {
    const response = await api.get('/shipments/driver/all-deliveries');
    return response.data;
  },

  // Get driver stats
  getStats: async (): Promise<{ success: boolean; data: DriverStats }> => {
    const response = await api.get('/shipments/driver/stats');
    return response.data;
  },

  // Start trip
  startTrip: async (shipmentId: number, currentLat?: number, currentLng?: number): Promise<{ success: boolean; data: Shipment; message: string }> => {
    const response = await api.post(`/shipments/${shipmentId}/start-trip`, {
      currentLat,
      currentLng
    });
    return response.data;
  },

  // Complete delivery (generates OTP)
  completeDelivery: async (shipmentId: number): Promise<{ success: boolean; data: Shipment; message: string }> => {
    const response = await api.post(`/shipments/${shipmentId}/complete-delivery`, {});
    return response.data;
  },

  // Update status with OTP for final completion
  updateStatus: async (
    shipmentId: number,
    status: string,
    otp?: string
  ): Promise<{ success: boolean; data: Shipment }> => {
    const response = await api.patch(`/shipments/${shipmentId}/status`, {
      status,
      otp,
    });
    return response.data;
  },

  // Get shipment by ID
  getShipmentById: async (shipmentId: number): Promise<{ success: boolean; data: Shipment }> => {
    const response = await api.get(`/shipments/${shipmentId}`);
    return response.data;
  },
};
