import api from './api';

export interface CreateInventoryRequest {
  productId: number;
  availableQty: number;
}

export const inventoryService = {
  create: async (data: CreateInventoryRequest) => {
    const response = await api.post('/inventory', {
      product_id: data.productId,
      available_qty: data.availableQty,
      reserved_qty: 0
    });
    return response.data;
  },

  getByProductId: async (productId: number) => {
    const response = await api.get(`/inventory/${productId}`);
    return response.data;
  },

  update: async (productId: number, availableQty: number) => {
    const response = await api.patch(`/inventory/${productId}`, {
      availableQty
    });
    return response.data;
  },
};
