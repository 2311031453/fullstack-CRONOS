//src/services/klien.js
import API from './api';

export const getAllPetambak = () => API.get('/klien/petambak');
export const getPetambakStock = (petambakId) => API.get(`/klien/petambak/${petambakId}/stock`);
export const createOrder = (orderData) => API.post('/klien/orders', orderData);
export const getAllOrders = () => API.get('/klien/orders');
export const getOrderTracking = (orderId) => API.get(`/klien/orders/${orderId}/tracking`);
export const completeOrder = (orderId) => API.put(`/klien/orders/${orderId}/complete`);
export const getOrderById = (orderId) => API.get(`/orders/${orderId}`);