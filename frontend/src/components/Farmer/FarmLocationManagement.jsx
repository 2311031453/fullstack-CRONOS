import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, FormControl, InputLabel, Select, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Chip, Alert, Snackbar
} from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import api from '../../services/api';

const FarmLocationManagement = () => {
  const [locations, setLocations] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [formData, setFormData] = useState({
    location_name: '',
    capacity: '',
    area: '',
    ownership_status: 'owned'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await api.get('/farmer/locations');
      setLocations(response.data);
    } catch (err) {
      console.error('Failed to fetch locations:', err);
      setError('Gagal memuat data lokasi');
    }
  };

  const handleOpenDialog = (location = null) => {
    if (location) {
      setEditingLocation(location);
      setFormData({
        location_name: location.location_name,
        capacity: location.capacity,
        area: location.area,
        ownership_status: location.ownership_status
      });
    } else {
      setEditingLocation(null);
      setFormData({
        location_name: '',
        capacity: '',
        area: '',
        ownership_status: 'owned'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingLocation(null);
    setFormData({
      location_name: '',
      capacity: '',
      area: '',
      ownership_status: 'owned'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (editingLocation) {
        await api.put(`/farmer/locations/${editingLocation.id}`, formData);
        setSuccess('Lokasi berhasil diperbarui');
      } else {
        await api.post('/farmer/locations', formData);
        setSuccess('Lokasi berhasil ditambahkan');
      }
      fetchLocations();
      handleCloseDialog();
    } catch (err) {
      console.error('Failed to save location:', err);
      setError(err.message || 'Gagal menyimpan lokasi');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus lokasi ini?')) return;

    try {
      await api.delete(`/farmer/locations/${id}`);
      setSuccess('Lokasi berhasil dihapus');
      fetchLocations();
    } catch (err) {
      console.error('Failed to delete location:', err);
      setError(err.message || 'Gagal menghapus lokasi');
    }
  };

  const handleCloseSnackbar = () => {
    setError('');
    setSuccess('');
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Manajemen Lokasi Tambak
        </Typography>
        <Button variant="contained" onClick={() => handleOpenDialog()}>
          Tambah Lokasi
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
              <TableCell>Nama Lokasi</TableCell>
              <TableCell>Kapasitas (ton)</TableCell>
              <TableCell>Luas (hektar)</TableCell>
              <TableCell>Status Kepemilikan</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {locations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography variant="body2" color="textSecondary">
                    Belum ada lokasi tambak
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              locations.map((location) => (
                <TableRow key={location.id}>
                  <TableCell>{location.location_name}</TableCell>
                  <TableCell>{location.capacity}</TableCell>
                  <TableCell>{location.area}</TableCell>
                  <TableCell>
                    <Chip 
                      label={location.ownership_status === 'owned' ? 'Milik Sendiri' : 'Sewa'} 
                      color={location.ownership_status === 'owned' ? 'success' : 'warning'} 
                    />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={location.status === 'active' ? 'Aktif' : 'Nonaktif'} 
                      color={location.status === 'active' ? 'success' : 'error'} 
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleOpenDialog(location)}>
                      <Edit />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(location.id)}>
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingLocation ? 'Edit Lokasi Tambak' : 'Tambah Lokasi Tambak'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              fullWidth
              margin="normal"
              label="Nama Lokasi"
              value={formData.location_name}
              onChange={(e) => setFormData({...formData, location_name: e.target.value})}
              required
            />
            <TextField
              fullWidth
              margin="normal"
              label="Kapasitas (ton)"
              type="number"
              value={formData.capacity}
              onChange={(e) => setFormData({...formData, capacity: e.target.value})}
              required
              inputProps={{ min: 0, step: 0.01 }}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Luas (hektar)"
              type="number"
              value={formData.area}
              onChange={(e) => setFormData({...formData, area: e.target.value})}
              required
              inputProps={{ min: 0, step: 0.01 }}
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Status Kepemilikan</InputLabel>
              <Select
                value={formData.ownership_status}
                label="Status Kepemilikan"
                onChange={(e) => setFormData({...formData, ownership_status: e.target.value})}
                required
              >
                <MenuItem value="owned">Milik Sendiri</MenuItem>
                <MenuItem value="rented">Sewa</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Batal</Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default FarmLocationManagement;