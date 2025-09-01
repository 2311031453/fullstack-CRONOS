import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, FormControl, InputLabel, Select, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Alert, Snackbar, Card, CardContent, Grid
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import id from 'date-fns/locale/id';
import api from '../../services/api';

const FeedManagement = () => {
  const [feedRecords, setFeedRecords] = useState([]);
  const [locations, setLocations] = useState([]);
  const [seeds, setSeeds] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [summary, setSummary] = useState({ data: [] }); // Inisialisasi dengan objek yang memiliki properti data
  const [formData, setFormData] = useState({
    location_id: '',
    seed_id: '',
    feed_type: '',
    feed_date: new Date(),
    planned_quantity: '',
    actual_quantity: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchFeedRecords();
    fetchLocations();
    fetchSeeds();
    fetchFeedSummary();
  }, []);

  const fetchFeedRecords = async () => {
    try {
      const response = await api.get('/farmer/feed');
      setFeedRecords(response.data);
    } catch (err) {
      console.error('Failed to fetch feed records:', err);
      setError('Gagal memuat data pakan');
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

  const fetchSeeds = async () => {
    try {
      const response = await api.get('/farmer/seeds');
      setSeeds(response.data);
    } catch (err) {
      console.error('Failed to fetch seeds:', err);
    }
  };

  const fetchFeedSummary = async () => {
    try {
      const response = await api.get('/farmer/feed/summary');
      setSummary(response.data || { data: [] }); // Pastikan response.data tidak undefined
    } catch (err) {
      console.error('Failed to fetch feed summary:', err);
      setSummary({ data: [] }); // Set default value jika error
    }
  };

  const handleOpenDialog = () => {
    setFormData({
      location_id: '',
      seed_id: '',
      feed_type: '',
      feed_date: new Date(),
      planned_quantity: '',
      actual_quantity: '',
      notes: ''
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/farmer/feed', {
        ...formData,
        feed_date: formData.feed_date.toISOString().split('T')[0]
      });
      setSuccess('Data pakan berhasil ditambahkan');
      fetchFeedRecords();
      fetchFeedSummary();
      handleCloseDialog();
    } catch (err) {
      console.error('Failed to save feed record:', err);
      setError(err.message || 'Gagal menyimpan data pakan');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setError('');
    setSuccess('');
  };

  const getEfficiency = (planned, actual) => {
    if (!actual || !planned) return 'N/A';
    const efficiency = ((actual / planned) * 100).toFixed(2);
    return `${efficiency}%`;
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Manajemen Pakan
        </Typography>
        <Button variant="contained" onClick={handleOpenDialog}>
          Tambah Data Pakan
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

      {/* Perbaikan: Gunakan summary.data dengan pengecekan yang aman */}
      {summary && summary.data && summary.data.length > 0 && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {summary.data.map((item, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {item.feed_type}
                  </Typography>
                  <Typography variant="body2">
                    Rencana: {item.total_planned} kg
                  </Typography>
                  <Typography variant="body2">
                    Realisasi: {item.total_actual || 0} kg
                  </Typography>
                  <Typography variant="body2">
                    Efisiensi: {getEfficiency(item.total_planned, item.total_actual)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Tanggal</TableCell>
              <TableCell>Lokasi</TableCell>
              <TableCell>Jenis Pakan</TableCell>
              <TableCell>Rencana (kg)</TableCell>
              <TableCell>Realisasi (kg)</TableCell>
              <TableCell>Efisiensi</TableCell>
              <TableCell>Catatan</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {feedRecords.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="textSecondary">
                    Belum ada data pakan
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              feedRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{new Date(record.feed_date).toLocaleDateString()}</TableCell>
                  <TableCell>{record.location_name || 'N/A'}</TableCell>
                  <TableCell>{record.feed_type}</TableCell>
                  <TableCell>{record.planned_quantity}</TableCell>
                  <TableCell>{record.actual_quantity || 'N/A'}</TableCell>
                  <TableCell>{getEfficiency(record.planned_quantity, record.actual_quantity)}</TableCell>
                  <TableCell>{record.notes || '-'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Tambah Data Pakan</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <FormControl fullWidth margin="normal">
              <InputLabel>Lokasi Tambak</InputLabel>
              <Select
                value={formData.location_id}
                label="Lokasi Tambak"
                onChange={(e) => setFormData({...formData, location_id: e.target.value})}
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
              <InputLabel>Bibit Udang</InputLabel>
              <Select
                value={formData.seed_id}
                label="Bibit Udang"
                onChange={(e) => setFormData({...formData, seed_id: e.target.value})}
              >
                <MenuItem value="">Pilih Bibit</MenuItem>
                {seeds.map((seed) => (
                  <MenuItem key={seed.id} value={seed.id}>
                    {seed.grade} - {seed.shrimp_type} ({seed.age_days} hari)
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              margin="normal"
              label="Jenis Pakan"
              value={formData.feed_type}
              onChange={(e) => setFormData({...formData, feed_type: e.target.value})}
              required
            />

            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={id}>
              <DatePicker
                label="Tanggal Pemberian"
                value={formData.feed_date}
                onChange={(date) => setFormData({...formData, feed_date: date})}
                renderInput={(params) => <TextField {...params} fullWidth margin="normal" />}
              />
            </LocalizationProvider>

            <TextField
              fullWidth
              margin="normal"
              label="Jumlah Rencana (kg)"
              type="number"
              value={formData.planned_quantity}
              onChange={(e) => setFormData({...formData, planned_quantity: e.target.value})}
              required
              inputProps={{ min: 0, step: 0.01 }}
            />

            <TextField
              fullWidth
              margin="normal"
              label="Jumlah Realisasi (kg)"
              type="number"
              value={formData.actual_quantity}
              onChange={(e) => setFormData({...formData, actual_quantity: e.target.value})}
              inputProps={{ min: 0, step: 0.01 }}
            />

            <TextField
              fullWidth
              margin="normal"
              label="Catatan"
              multiline
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
            />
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

export default FeedManagement;