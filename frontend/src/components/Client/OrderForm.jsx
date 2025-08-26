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