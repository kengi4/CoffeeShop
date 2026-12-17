import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export const api = {
  getProducts: () => axios.get(`${API_URL}/products`),
  createOrder: (orderData) => axios.post(`${API_URL}/orders`, orderData),
  getOrder: (id) => axios.get(`${API_URL}/orders/${id}`),
  updateOrderStatus: (id, status) => axios.patch(`${API_URL}/orders/${id}/status`, { status }),
  
  loginUser: (data) => axios.post(`${API_URL}/users/login`, data),
  createUser: (userData) => axios.post(`${API_URL}/users`, userData),

  createProduct: (productData) => axios.post(`${API_URL}/products`, productData),
  updateProduct: (id, productData) => axios.put(`${API_URL}/products/${id}`, productData),
  deleteProduct: (id) => axios.delete(`${API_URL}/products/${id}`)
};
