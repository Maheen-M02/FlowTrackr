import api from './api';

export interface Product {
  product_id: number;
  seller_id: number;
  seller_user_id: string; // UUID of the seller user
  name: string;
  description: string;
  price: number;
}

export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
}

export const productsService = {
  getAll: async () => {
    const response = await api.get('/products');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  create: async (data: CreateProductRequest) => {
    const response = await api.post('/products', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateProductRequest>) => {
    const response = await api.patch(`/products/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};
