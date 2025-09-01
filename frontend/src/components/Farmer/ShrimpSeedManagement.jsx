import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, FormControl, InputLabel, Select, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, IconButton, Chip, Alert, Snackbar, Tooltip
} from '@mui/material';
import { Edit, CalendarToday, EventAvailable } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import id from 'date-fns/locale/id';
import api from '../../services/api';

const ShrimpSeedManagement = () => {
  const [seeds, setSeeds] = useState([]);
  const [locations, setLocations] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingSeed, setEditingSeed] = useState(null);
  const [formData, setFormData] = useState({
    location_id: '',
    grade: 'A',
    age_days: '',
    shrimp_type: 'vaname',
    quantity: '',
    seeding_date: null,
    estimated_harvest_date: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSeeds();
    fetchLocations();
  }, []);

  const fetchSeeds = async () => {
    try {
      const response = await api.get('/farmer/seeds');
      setSeeds(response.data);
    } catch (err) {
      console.error('Failed to fetch seeds:', err);
      setError('Gagal memuat data bibit');
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await api.get('/farmer/locations');
      setLocations(response.data);
    } catch (err) {
      console.error('Failed to fetch locations:', err);
    }
  };

  const handleOpenDialog = (seed = null) => {
    if (seed) {
      setEditingSeed(seed);
      setFormData({
        location_id: seed.location_id || '',
        grade: seed.grade,
        age_days: seed.age_days,
        shrimp_type: seed.shrimp_type,
        quantity: seed.quantity,
        seeding_date: seed.seeding_date ? new Date(seed.seeding_date) : null,
        estimated_harvest_date: seed.estimated_harvest_date ? new Date(seed.estimated_harvest_date) : null
      });
    } else {
      setEditingSeed(null);
      setFormData({
        location_id: '',
        grade: 'A',
        age_days: '',
        shrimp_type: 'vaname',
        quantity: '',
        seeding_date: null,
        estimated_harvest_date: null
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingSeed(null);
    setFormData({
      location_id: '',
      grade: 'A',
      age_days: '',
      shrimp_type: 'vaname',
      quantity: '',
      seeding_date: null,
      estimated_harvest_date: null
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        seeding_date: formData.seeding_date ? formData.seeding_date.toISOString().split('T')[0] : null,
        estimated_harvest_date: formData.estimated_harvest_date ? formData.estimated_harvest_date.toISOString().split('T')[0] : null
      };

      if (editingSeed) {
        await api.put(`/farmer/seeds/${editingSeed.id}`, payload);
        setSuccess('Data bibit berhasil diperbarui');
      } else {
        await api.post('/farmer/seeds', payload);
        setSuccess('Data bibit berhasil ditambahkan');
      }
      fetchSeeds();
      handleCloseDialog();
    } catch (err) {
      console.error('Failed to save seed:', err);
      setError(err.message || 'Gagal menyimpan data bibit');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setError('');
    setSuccess('');
  };

  const getShrimpTypeLabel = (type) => {
    return type === 'vaname' ? 'Vaname' : 'Windu';
  };

  const getHarvestStatusColor = (status) => {
    switch (status) {
      case 'ready': return 'success';
      case 'growing': return 'warning';
      case 'unknown': return 'default';
      default: return 'default';
    }
  };

  const getHarvestStatusLabel = (status) => {
    switch (status) {
      case 'ready': return 'Siap Panen';
      case 'growing': return 'Dalam Budidaya';
      case 'unknown': return 'Tidak Diketahui';
      default: return status;
    }
  };

  const calculateDaysToHarvest = (harvestDate) => {
    if (!harvestDate) return null;
    const today = new Date();
    const harvest = new Date(harvestDate);
    const diffTime = harvest - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Manajemen Bibit Udang
        </Typography>
        <Button variant="contained" onClick={() => handleOpenDialog()}>
          Tambah Data Bibit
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
              <TableCell>Lokasi</TableCell>
              <TableCell>Grade</TableCell>
              <TableCell>Umur (hari)</TableCell>
              <TableCell>Jenis Udang</TableCell>
              <TableCell>Kuantitas</TableCell>
              <TableCell>Tanggal Tebar</TableCell>
              <TableCell>Estimasi Panen</TableCell>
              <TableCell>Status Panen</TableCell>
              <TableCell>Tanggal Input</TableCell>
              <TableCell>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {seeds.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center">
                  <Typography variant="body2" color="textSecondary">
                    Belum ada data bibit
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              seeds.map((seed) => {
                const daysToHarvest = calculateDaysToHarvest(seed.estimated_harvest_date);
                
                return (
                  <TableRow key={seed.id}>
                    <TableCell>{seed.location_name || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip label={seed.grade} color={
                        seed.grade === 'A' ? 'success' : 
                        seed.grade === 'B' ? 'warning' : 'error'
                      } />
                    </TableCell>
                    <TableCell>{seed.age_days} hari</TableCell>
                    <TableCell>{getShrimpTypeLabel(seed.shrimp_type)}</TableCell>
                    <TableCell>{seed.quantity.toLocaleString()}</TableCell>
                    <TableCell>
                      {seed.seeding_date ? new Date(seed.seeding_date).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>
                      {seed.estimated_harvest_date ? (
                        <Tooltip title={daysToHarvest !== null ? `${daysToHarvest} hari lagi` : ''}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <EventAvailable sx={{ fontSize: 16, mr: 0.5 }} />
                            {new Date(seed.estimated_harvest_date).toLocaleDateString()}
                          </Box>
                        </Tooltip>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={getHarvestStatusLabel(seed.harvest_status)} 
                        color={getHarvestStatusColor(seed.harvest_status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{new Date(seed.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleOpenDialog(seed)}>
                        <Edit />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingSeed ? 'Edit Data Bibit Udang' : 'Tambah Data Bibit Udang'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <FormControl fullWidth margin="normal">
              <InputLabel>Lokasi Tambak</InputLabel>
              <Select
                value={formData.location_id}
                label="Lokasi Tambak"
                onChange={(e) => setFormData({...formData, location_id: e.target.value})}
                required
              >
                <MenuItem value="">Pilih Lokasi</MenuItem>
                {locations.map((location) => (
                  <MenuItem key={location.id} value={location.id}>
                    {location.location_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth margin="normal">
              <InputLabel>Grade</InputLabel>
              <Select
                value={formData.grade}
                label="Grade"
                onChange={(e) => setFormData({...formData, grade: e.target.value})}
                required
              >
                <MenuItem value="A">A (Terbaik)</MenuItem>
                <MenuItem value="B">B (Baik)</MenuItem>
                <MenuItem value="C">C (Cukup)</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              margin="normal"
              label="Umur (hari)"
              type="number"
              value={formData.age_days}
              onChange={(e) => setFormData({...formData, age_days: e.target.value})}
              required
              inputProps={{ min: 0, max: 365 }}
            />

            <FormControl fullWidth margin="normal">
              <InputLabel>Jenis Udang</InputLabel>
              <Select
                value={formData.shrimp_type}
                label="Jenis Udang"
                onChange={(e) => setFormData({...formData, shrimp_type: e.target.value})}
                required
              >
                <MenuItem value="vaname">Vaname</MenuItem>
                <MenuItem value="windu">Windu</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              margin="normal"
              label="Kuantitas"
              type="number"
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})}
              required
              inputProps={{ min: 1 }}
            />

            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={id}>
              <DatePicker
                label="Tanggal Tebar"
                value={formData.seeding_date}
                onChange={(date) => setFormData({...formData, seeding_date: date})}
                maxDate={new Date()}
                renderInput={(params) => (
                  <TextField 
                    {...params} 
                    fullWidth 
                    margin="normal" 
                    helperText="Tanggal ketika bibit ditebar di tambak"
                  />
                )}
              />

              <DatePicker
                label="Estimasi Tanggal Panen"
                value={formData.estimated_harvest_date}
                onChange={(date) => setFormData({...formData, estimated_harvest_date: date})}
                minDate={formData.seeding_date || new Date()}
                renderInput={(params) => (
                  <TextField 
                    {...params} 
                    fullWidth 
                    margin="normal" 
                    helperText="Perkiraan tanggal panen berdasarkan umur bibit"
                  />
                )}
              />
            </LocalizationProvider>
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

export default ShrimpSeedManagement;