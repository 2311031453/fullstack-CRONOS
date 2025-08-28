//src/components/Client/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Box, Typography, Tabs, Tab, Card, CardContent } from '@mui/material';
import OrderForm from './OrderForm';
import OrderTracking from './OrderTracking';
import api, { getApiPrefix } from '../../services/api';
import FeedInfo from '../Farmer/FeedInfo';

const Dashboard = () => {
  const [value, setValue] = useState(0);
  const [orders, setOrders] = useState([]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const fetchOrders = async () => {
    try {
      const prefix = getApiPrefix();
      const response = await api.get(`${prefix}/orders`);
      setOrders(response.data || []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Klien
      </Typography>
      
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6">Informasi Order</Typography>
          <Typography>
            Harga Standar : Rp65,000/kg. Pilih antara pickup atau delivery.
          </Typography>
        </CardContent>
      </Card>
      
      <Tabs value={value} onChange={handleChange} sx={{ mb: 3 }}>
        <Tab label="Buat Order" />
        <Tab label="Lacak Order" />
        <Tab label="Informasi Pakan" />
      </Tabs>
      
      {value === 0 && <OrderForm fetchOrders={fetchOrders} />}
      {value === 1 && <OrderTracking orders={orders} fetchOrders={fetchOrders} />}
      {value === 2 && <FeedInfo />}
    </Box>
  );
};

export default Dashboard;

//src/components/Client/OrderForm.jsx
import React, { useState, useEffect } from 'react';
import { Box, TextField, Button, Typography, FormControl, InputLabel, Select, MenuItem, CircularProgress, Alert } from '@mui/material';
import api, { getApiPrefix } from '../../services/api';

const OrderForm = ({ fetchOrders }) => {
  const [quantity, setQuantity] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [vehicleType, setVehicleType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [selectedFarmer, setSelectedFarmer] = useState('');
  const [price, setPrice] = useState(65000);

  useEffect(() => {
    const fetchFarmers = async () => {
      try {
        const prefix = getApiPrefix();
        const response = await api.get(`${prefix}/farmers`);
        setFarmers(response.data);
        if (response.data.length > 0) {
          setSelectedFarmer(response.data[0].id);
          setPrice(response.data[0].stock.price_per_kg);
        }
      } catch (err) {
        console.error('Failed to fetch farmers:', err);
      }
    };
    fetchFarmers();
  }, []);

  const handleFarmerChange = (e) => {
    const farmerId = e.target.value;
    const farmer = farmers.find(f => f.id === farmerId);
    setSelectedFarmer(farmerId);
    setPrice(farmer.stock.price_per_kg);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (!quantity || isNaN(quantity)) {
      setError('Please enter a valid quantity');
      return;
    }
    
    if (!selectedFarmer) {
      setError('Please select a farmer');
      return;
    }
    
    setLoading(true);
    try {
      const prefix = getApiPrefix();
      const payload = {
        quantity_kg: parseFloat(quantity),
        delivery_method: deliveryMethod,
        farmer_id: selectedFarmer
      };
      
      if (deliveryMethod === 'delivery') {
        if (!vehicleType) {
          setError('Please select vehicle type for delivery');
          setLoading(false);
          return;
        }
        payload.vehicle_type = vehicleType;
      }
      
      await api.post(`${prefix}/orders`, payload);
      fetchOrders();
      setQuantity('');
      setDeliveryMethod('pickup');
      setVehicleType('');
      setError({ type: 'success', message: 'Order created successfully!' });
    } catch (err) {
      console.error('Failed to create order:', err);
      if (err?.message) setError(err.message);
      else setError('Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Buat Order Baru
      </Typography>
      
      {error && (
        <Alert severity={typeof error === 'object' ? error.type : 'error'} sx={{ mb: 2 }}>
          {typeof error === 'object' ? error.message : error}
        </Alert>
      )}
      
      <FormControl fullWidth margin="normal">
        <InputLabel>Pilih Petambak</InputLabel>
        <Select
          value={selectedFarmer}
          label="Select Farmer"
          onChange={handleFarmerChange}
          required
        >
          {farmers.map((farmer) => (
            <MenuItem key={farmer.id} value={farmer.id}>
              {farmer.name} - {farmer.stock.quantity_kg} kg tersedia @ Rp{farmer.stock.price_per_kg.toLocaleString()}/kg
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      
      <TextField
        fullWidth
        margin="normal"
        label="Kuantitas (kg)"
        type="Angka"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        required
        inputProps={{ min: 1, max: 9000000000000000000 }}
      />
      
      <Typography variant="body1" sx={{ mt: 1 }}>
        Harga: Rp{price.toLocaleString()}/kg
      </Typography>
      
      <FormControl fullWidth margin="normal">
        <InputLabel>Metode Pengiriman</InputLabel>
        <Select
          value={deliveryMethod}
          label="Delivery Method"
          onChange={(e) => setDeliveryMethod(e.target.value)}
          required
        >
          <MenuItem value="pickup">Pickup</MenuItem>
          <MenuItem value="delivery">Delivery</MenuItem>
        </Select>
      </FormControl>
      
      {deliveryMethod === 'delivery' && (
        <FormControl fullWidth margin="normal">
          <InputLabel>Tipe Kendaraan</InputLabel>
          <Select
            value={vehicleType}
            label="Vehicle Type"
            onChange={(e) => setVehicleType(e.target.value)}
            required
          >
            <MenuItem value="pick-up">Pick-up Truck</MenuItem>
            <MenuItem value="truck">Truck</MenuItem>
          </Select>
        </FormControl>
      )}
      
      <Button type="submit" variant="contained" color="primary" disabled={loading} sx={{ mt: 2 }}>
        {loading ? <CircularProgress size={24} /> : 'Place Order'}
      </Button>
    </Box>
  );
};

export default OrderForm;

//src/components/Client/OrderTracking.jsx
import React, { useState } from "react";
import { 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, 
  Button, CircularProgress, Chip, Dialog, DialogTitle, DialogContent, 
  DialogActions, Typography, Box, Stepper, Step, StepLabel 
} from "@mui/material";
import api, { getApiPrefix } from "../../services/api";

const statusColors = {
  pending: "warning",
  approved: "info",
  shipped: "primary",
  delivered: "success",
  completed: "default",
  cancelled: "error",
};

const statusSteps = ['pending', 'approved', 'shipped', 'delivered', 'completed'];

const OrderTracking = ({ orders, fetchOrders }) => {
  const [loadingId, setLoadingId] = useState(null);
  const [trackingDialog, setTrackingDialog] = useState({ open: false, orderId: null, tracking: [] });
  const [activeStep, setActiveStep] = useState({});

  const handleCompleteOrder = async (orderId) => {
    try {
      setLoadingId(orderId);
      const prefix = getApiPrefix();
      await api.put(`${prefix}/orders/${orderId}/complete`);
      await fetchOrders();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  const handleViewTracking = async (orderId) => {
    try {
      const prefix = getApiPrefix();
      const response = await api.get(`${prefix}/orders/${orderId}/tracking`);
      
      // Calculate active step
      const order = orders.find(o => o.id === orderId);
      const currentStatus = order.status;
      const activeStepIndex = statusSteps.indexOf(currentStatus);
      
      setTrackingDialog({
        open: true,
        orderId,
        tracking: response.data
      });
      
      setActiveStep(prev => ({
        ...prev,
        [orderId]: activeStepIndex >= 0 ? activeStepIndex : 0
      }));
    } catch (err) {
      console.error('Failed to fetch tracking:', err);
    }
  };

  return (
    <>
      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Petambak</TableCell>
              <TableCell>Kuantitas (kg)</TableCell>
              <TableCell>Harga / kg</TableCell>
              <TableCell>Total Harga</TableCell>
              <TableCell>Pengiriman</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.length ? (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>{order.farmer_name}</TableCell>
                  <TableCell>{order.quantity_kg}</TableCell>
                  <TableCell>Rp{order.price_per_kg?.toLocaleString()}</TableCell>
                  <TableCell>Rp{order.total_price?.toLocaleString()}</TableCell>
                  <TableCell>{order.delivery_method}</TableCell>
                  <TableCell>
                    <Chip label={order.status} color={statusColors[order.status] || "default"} />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button 
                        variant="outlined" 
                        size="small" 
                        onClick={() => handleViewTracking(order.id)}
                      >
                        Track
                      </Button>
                      {order.status === "delivered" && order.delivery_method === 'delivery' && (
                        <Button 
                          variant="contained" 
                          size="small" 
                          onClick={() => handleCompleteOrder(order.id)} 
                          disabled={loadingId === order.id}
                        >
                          {loadingId === order.id ? <CircularProgress size={24} /> : "Complete"}
                        </Button>
                      )}
                      {order.delivery_method === 'pickup' && order.status === 'approved' && (
                        <Button 
                          variant="contained" 
                          size="small" 
                          onClick={() => handleCompleteOrder(order.id)} 
                          disabled={loadingId === order.id}
                        >
                          {loadingId === order.id ? <CircularProgress size={24} /> : "Pickup Complete"}
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">Order tidak ditemukan</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog 
        open={trackingDialog.open} 
        onClose={() => setTrackingDialog({ open: false, orderId: null, tracking: [] })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Pelacakan Order</DialogTitle>
        <DialogContent>
          {trackingDialog.orderId && (
            <>
              <Stepper activeStep={activeStep[trackingDialog.orderId]} sx={{ mb: 3 }}>
                {statusSteps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>
              
              <Typography variant="h6" gutterBottom>
                Riwayat Pelacakan
              </Typography>
              
              {trackingDialog.tracking.map((track, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                  <Typography variant="subtitle2">
                    <strong>Status:</strong> {track.status}
                  </Typography>
                  {track.location && (
                    <Typography variant="body2">
                      <strong>Lokasi:</strong> {track.location}
                    </Typography>
                  )}
                  {track.notes && (
                    <Typography variant="body2">
                      <strong>Catatan:</strong> {track.notes}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    {new Date(track.created_at).toLocaleString()}
                  </Typography>
                </Box>
              ))}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTrackingDialog({ open: false, orderId: null, tracking: [] })}>
            Tutup
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default OrderTracking;

//src/components/Farmer/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Box, Typography, Tabs, Tab, Card, CardContent } from '@mui/material';
import StockManagement from './StockManagement';
import OrderManagement from './OrderManagement';
import FeedInfo from './FeedInfo';
import api from '../../services/api';

const Dashboard = () => {
  const [value, setValue] = useState(0);
  const [stock, setStock] = useState(null);

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const response = await api.get('/farmer/stock');
        setStock(response.data);
      } catch (err) {
        console.error('Failed to fetch stock:', err);
      }
    };
    fetchStock();
  }, []);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Petambak
      </Typography>
      
      {stock && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6">Stok Tersedia</Typography>
            <Typography>
              {stock.quantity_kg} kg tersedia di harga Rp{stock.price_per_kg?.toLocaleString()}/kg
            </Typography>
          </CardContent>
        </Card>
      )}
      
      <Tabs value={value} onChange={handleChange} sx={{ mb: 3 }}>
        <Tab label="Manajemen Stok" />
        <Tab label="Manajemen Order" />
        <Tab label="Informasi Pakan" />
      </Tabs>
      
      {value === 0 && <StockManagement stock={stock} setStock={setStock} />}
      {value === 1 && <OrderManagement />}
      {value === 2 && <FeedInfo />}
    </Box>
  );
};

export default Dashboard;

//src/components/Farmer/FeedInfo.jsx
import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const FeedInfo = () => {
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Informasi Pakan
      </Typography>
      <Paper sx={{ p: 3, mb: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Jenis Pakan:</strong> Crumble (5-30 days), Pelet (30 days to harvest)
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Jadwal Pakan:</strong> 3 kali per hari pada jam 7 AM, 11 AM, and 4 PM
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Jumlah Sekali Pakan:</strong> 3 kg per pakan
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Asal Benih:</strong> Kalianda
        </Typography>
      </Paper>
    </Box>
  );
};

export default FeedInfo;

//src/components/Farmer/OrderManagement.jsx
import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  Select, 
  MenuItem,
  CircularProgress,
  Chip,
  Alert,
  Snackbar,
  Button
} from '@mui/material';
import api from '../../services/api';

const statusColors = {
  pending: 'default',
  approved: 'primary',
  shipped: 'info',
  delivered: 'warning',
  completed: 'success'
};

const statusLabels = {
  pending: 'Tertunda',
  approved: 'Disetujui',
  shipped: 'Dikirim',
  delivered: 'Diantar',
  completed: 'Selesai'
};

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/farmer/orders');
        console.log('Orders response:', response);
        setOrders(response.data || []);
      } catch (err) {
        console.error('Failed to fetch orders:', err);
        setError('Gagal memuat data order');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    setUpdating(prev => ({ ...prev, [orderId]: true }));
    setError('');
    
    try {
      console.log('Updating order:', orderId, 'to status:', status);
      // Mengubah endpoint untuk update status
      const response = await api.put(`/farmer/orders/${orderId}/status`, { status });
      console.log('Update response:', response);
      
      setOrders(orders.map(order => 
        (order.id === orderId || order._id === orderId) ? response.data : order
      ));
      setSuccess('Status order berhasil diupdate');
    } catch (err) {
      console.error('Failed to update order status:', err);
      setError(err.message || 'Gagal mengupdate status order');
    } finally {
      setUpdating(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const handleCloseSnackbar = () => {
    setError('');
    setSuccess('');
  };

  const refreshOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/farmer/orders');
      setOrders(response.data || []);
      setSuccess('Data order diperbarui');
    } catch (err) {
      console.error('Failed to refresh orders:', err);
      setError('Gagal memuat ulang data order');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Manajemen Order
        </Typography>
        <Button variant="outlined" onClick={refreshOrders} disabled={loading}>
          Refresh
        </Button>
      </Box>
      
      <Snackbar open={!!error} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
      
      <Snackbar open={!!success} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID Order</TableCell>
              <TableCell>Klien</TableCell>
              <TableCell>Kuantitas (kg)</TableCell>
              <TableCell>Harga/kg</TableCell>
              <TableCell>Harga Total</TableCell>
              <TableCell>Metode Pengiriman</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography variant="body2" color="textSecondary">
                    Tidak ada order
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id || order._id}>
                  <TableCell>#{order.id || order._id}</TableCell>
                  <TableCell>{order.client_name || 'N/A'}</TableCell>
                  <TableCell>{order.quantity_kg}</TableCell>
                  <TableCell>Rp{order.price_per_kg?.toLocaleString()}</TableCell>
                  <TableCell>Rp{order.total_price?.toLocaleString()}</TableCell>
                  <TableCell>{order.delivery_method || 'N/A'}</TableCell>
                  <TableCell>
                    <Chip 
                      label={statusLabels[order.status] || order.status} 
                      color={statusColors[order.status] || 'default'} 
                    />
                  </TableCell>
                  <TableCell>
                    <Select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id || order._id, e.target.value)}
                      size="small"
                      disabled={updating[order.id || order._id]}
                      displayEmpty
                    >
                      <MenuItem value="pending">Tertunda</MenuItem>
                      <MenuItem value="approved">Disetujui</MenuItem>
                      <MenuItem value="shipped">Dikirim</MenuItem>
                      <MenuItem value="delivered">Diantar</MenuItem>
                      <MenuItem value="completed">Selesai</MenuItem>
                    </Select>
                    {updating[order.id || order._id] && <CircularProgress size={24} sx={{ ml: 2 }} />}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default OrderManagement;

//src/components/Farmer/StockManagement.jsx
import React, { useState } from 'react';
import { 
  Box, 
  TextField, 
  Button, 
  Typography, 
  CircularProgress,
  Alert
} from '@mui/material';
import api from '../../services/api';

const StockManagement = ({ stock, setStock }) => {
  const [quantity, setQuantity] = useState(stock?.quantity_kg || '');
  const [price, setPrice] = useState(stock?.price_per_kg || 65000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (!quantity || isNaN(quantity)) {
      setError('Please enter a valid quantity');
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.put('/farmer/stock', { 
        quantity_kg: parseFloat(quantity),
        price_per_kg: parseFloat(price)
      });
      setStock(response.data);
    } catch (err) {
      console.error('Failed to update stock:', err);
      setError(err.message || 'Failed to update stock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Update Stok
      </Typography>
      
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      
      <TextField
        fullWidth
        margin="normal"
        label="Kuantitas (kg)"
        type="Angka"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        required
        inputProps={{ min: 0 }}
      />
      
      <TextField
        fullWidth
        margin="normal"
        label="Harga per kg (Rp)"
        type="Angka"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        required
        inputProps={{ min: 1 }}
      />
      
      <Button
        type="submit"
        variant="contained"
        color="primary"
        disabled={loading}
        sx={{ mt: 2 }}
      >
        {loading ? <CircularProgress size={24} /> : 'Update Stock'}
      </Button>
    </Box>
  );
};

export default StockManagement;

//src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => {
    // Return data directly for successful responses
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    // Return a consistent error format
    const errorMessage = error.response?.data?.message || 
                         error.response?.data?.error || 
                         error.message || 
                         'Server error';
    
    return Promise.reject(new Error(errorMessage));
  }
);

// Prefix API sesuai role
export const getApiPrefix = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) return '/client';
  return user.role === 'farmer' ? '/farmer' : '/client';
};

export default api;

//src/services/klien.js
import API from './api';

export const getAllPetambak = () => API.get('/klien/petambak');
export const getPetambakStock = (petambakId) => API.get(`/klien/petambak/${petambakId}/stock`);
export const createOrder = (orderData) => API.post('/klien/orders', orderData);
export const getAllOrders = () => API.get('/klien/orders');
export const getOrderTracking = (orderId) => API.get(`/klien/orders/${orderId}/tracking`);
export const completeOrder = (orderId) => API.put(`/klien/orders/${orderId}/complete`);
export const getOrderById = (orderId) => API.get(`/orders/${orderId}`);

//src/services/petambak.js
import API from './api';

export const register = (userData) => API.post('/auth/register', userData);
export const login = (credentials) => API.post('/auth/login', credentials);
export const getProfile = () => API.get('/auth/profile');
export const logout = () => {
  localStorage.removeItem('token');
};