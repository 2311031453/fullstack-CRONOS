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