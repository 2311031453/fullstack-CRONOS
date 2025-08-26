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