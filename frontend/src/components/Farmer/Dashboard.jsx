// src/components/Farmer/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Box, Typography, Tabs, Tab, Card, CardContent, AppBar, Toolbar } from '@mui/material';
import StockManagement from './StockManagement';
import OrderManagement from './OrderManagement';
import FeedInfo from './FeedInfo';
import FarmLocationManagement from './FarmLocationManagement';
import ShrimpSeedManagement from './ShrimpSeedManagement';
import FeedManagement from './FeedManagement';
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
    <Box sx={{ p: 3, backgroundColor: '#D5F1D6FF', minHeight: '100vh' }}>
      <AppBar position="static" color="transparent" elevation={0} sx={{ mb: 3, backgroundColor: 'white' }}>
        <Toolbar>
          <Typography variant="h4" color="#D6F97EFF" sx={{ flexGrow: 1 }}>
            Petambak Dashboard
          </Typography>
        </Toolbar>
      </AppBar>
      
      {stock && (
        <Card sx={{ mb: 3, borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <CardContent>
            <Typography variant="h6" color="success.main" gutterBottom>Stok Tersedia</Typography>
            <Typography color="text.secondary">
              {stock.quantity_kg} kg tersedia di harga Rp{stock.price_per_kg?.toLocaleString()}/kg
            </Typography>
          </CardContent>
        </Card>
      )}
      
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
        <Tab label="Manajemen Lokasi" />
        <Tab label="Manajemen Bibit" />
        <Tab label="Manajemen Pakan" />
        <Tab label="Manajemen Stok" />
        <Tab label="Manajemen Order" />
        <Tab label="Informasi Pakan" />
      </Tabs>
      
      {value === 0 && <FarmLocationManagement />}
      {value === 1 && <ShrimpSeedManagement />}
      {value === 2 && <FeedManagement />}
      {value === 3 && <StockManagement stock={stock} setStock={setStock} />}
      {value === 4 && <OrderManagement />}
      {value === 5 && <FeedInfo />}
    </Box>
  );
};

export default Dashboard;