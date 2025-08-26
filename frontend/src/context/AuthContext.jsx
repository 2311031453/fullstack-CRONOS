//src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import { login as authLogin, register as authRegister } from '../services/auth';
import Notification from '../components/Shared/Notification';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const showNotification = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const login = async (email, password) => {
    try {
      setAuthError(null);
      const response = await authLogin(email, password);
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      showNotification('Login successful!', 'success');
      
      return { success: true, user: response.user };
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Login failed';
      setAuthError(errorMsg);
      showNotification(errorMsg, 'error');
      throw errorMsg;
    }
  };

  const register = async (name, email, password, role) => {
    try {
      setAuthError(null);
      const response = await authRegister(name, email, password, role);
      
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      showNotification('Registration successful! Please login', 'success');
      
      return { success: true, user: response.user };
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Registration failed';
      setAuthError(errorMsg);
      showNotification(errorMsg, 'error');
      throw errorMsg;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setAuthError(null);
    showNotification('Logged out successfully', 'info');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      authError,
      showNotification,
      login, 
      register, 
      logout 
    }}>
      {children}
      <Notification 
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={() => setNotification({...notification, open: false})}
      />
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};