//src/services/petambak.js
import API from './api';

export const register = (userData) => API.post('/auth/register', userData);
export const login = (credentials) => API.post('/auth/login', credentials);
export const getProfile = () => API.get('/auth/profile');
export const logout = () => {
  localStorage.removeItem('token');
};