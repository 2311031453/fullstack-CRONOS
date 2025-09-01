// src/components/Client/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Box, Typography, Tabs, Tab, Card, CardContent, AppBar, Toolbar } from '@mui/material';
import OrderForm from './OrderForm';
import OrderTracking from './OrderTracking';
import Traceability from './Traceability';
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
    <Box sx={{ p: 3, backgroundColor: '#D5F1D6FF', minHeight: '100vh' }}>
      <AppBar position="static" color="transparent" elevation={0} sx={{ mb: 3, backgroundColor: 'white' }}>
        <Toolbar>
          <Typography variant="h4" color="#D6F97EFF" sx={{ flexGrow: 1 }}>
            Klien Dashboard
          </Typography>
        </Toolbar>
      </AppBar>
      
      <Card sx={{ mb: 3, borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <CardContent>
          <Typography variant="h6" color="success.main" gutterBottom>Informasi Order</Typography>
          <Typography color="text.secondary">
            Harga Standar : Rp65,000/kg. Pilih antara pickup atau delivery.
          </Typography>
        </CardContent>
      </Card>
      
      <Tabs 
        value={value} 
        onChange={handleChange} 
        sx={{ 
          mb: 3,
          '& .MuiTab-root': {
            color: 'text.secondary',
            '&.Mui-selected': {
              color: 'success.main',
            }
          },
          '& .MuiTabs-indicator': {
            backgroundColor: 'success.main',
          }
        }}
        variant="scrollable"
        scrollButtons="auto"
      >
        <Tab label="Buat Order" />
        <Tab label="Lacak Order" />
        <Tab label="Traceability" />
        <Tab label="Informasi Pakan" />
      </Tabs>
      
      {value === 0 && <OrderForm fetchOrders={fetchOrders} />}
      {value === 1 && <OrderTracking orders={orders} fetchOrders={fetchOrders} />}
      {value === 2 && <Traceability orders={orders} />}
      {value === 3 && <FeedInfo />}
    </Box>
  );
};

export default Dashboard;