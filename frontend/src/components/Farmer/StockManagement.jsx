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