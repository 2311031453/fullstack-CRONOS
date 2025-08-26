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