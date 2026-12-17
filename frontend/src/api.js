import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const http = axios.create({
  baseURL: API_URL,
});

export const api = {
  getProducts: () => http.get('/products'),
  createOrder: (orderData) => http.post('/orders', orderData),
  getOrders: () => http.get('/orders'),
  getOrder: (id, config) => http.get(`/orders/${id}`, config),
  updateOrderStatus: (id, status) => http.patch(`/orders/${id}/status`, { status }),

  loginUser: (data) => http.post('/users/login', data),
  createUser: (userData) => http.post('/users', userData),

  createProduct: (productData) => http.post('/products', productData),
  updateProduct: (id, productData) => http.put(`/products/${id}`, productData),
  deleteProduct: (id) => http.delete(`/products/${id}`),
};
