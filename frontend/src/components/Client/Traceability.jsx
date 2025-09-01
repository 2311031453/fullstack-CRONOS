//traceability.jsx
import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Stepper, Step, StepLabel,
  Accordion, AccordionSummary, AccordionDetails, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Alert, CircularProgress
} from '@mui/material';
import { ExpandMore, LocationOn, LocalFlorist, Restaurant, Agriculture } from '@mui/icons-material';
import api from '../../services/api';

const Traceability = ({ orders }) => {
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [traceabilityData, setTraceabilityData] = useState({});
  const [loading, setLoading] = useState({});

  const handleAccordionChange = async (orderId) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
      return;
    }

    setExpandedOrder(orderId);
    
    // Jika data traceability belum di-load, load sekarang
    if (!traceabilityData[orderId]) {
      setLoading(prev => ({ ...prev, [orderId]: true }));
      try {
        const response = await api.get(`/traceability/orders/${orderId}`);
        setTraceabilityData(prev => ({
          ...prev,
          [orderId]: response.data
        }));
      } catch (err) {
        console.error('Failed to fetch traceability:', err);
        // Set empty data to avoid repeated requests
        setTraceabilityData(prev => ({
          ...prev,
          [orderId]: null
        }));
      } finally {
        setLoading(prev => ({ ...prev, [orderId]: false }));
      }
    }
  };

  const getStatusSteps = () => {
    return ['Bibit', 'Pembesaran', 'Panen', 'Pengiriman', 'Sampai'];
  };

  const getActiveStep = (order) => {
    switch (order.status) {
      case 'pending': return 0;
      case 'approved': return 1;
      case 'shipped': return 2;
      case 'delivered': return 3;
      case 'completed': return 4;
      default: return 0;
    }
  };

  const renderTraceabilityContent = (data) => {
    if (!data) {
      return <Alert severity="info">Data traceability tidak tersedia</Alert>;
    }

    return (
      <Box sx={{ mt: 2 }}>
        {/* Informasi Lokasi */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <LocationOn sx={{ mr: 1 }} /> Informasi Lokasi Tambak
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell><strong>Nama Lokasi</strong></TableCell>
                    <TableCell>{data.location_name || 'N/A'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Kapasitas</strong></TableCell>
                    <TableCell>{data.capacity ? `${data.capacity} ton` : 'N/A'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Luas</strong></TableCell>
                    <TableCell>{data.area ? `${data.area} hektar` : 'N/A'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Status Kepemilikan</strong></TableCell>
                    <TableCell>
                      {data.ownership_status === 'owned' ? 'Milik Sendiri' : 
                       data.ownership_status === 'rented' ? 'Sewa' : 'N/A'}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Informasi Bibit */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <LocalFlorist sx={{ mr: 1 }} /> Informasi Bibit Udang
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell><strong>Grade</strong></TableCell>
                    <TableCell>
                      <Chip label={data.seed_grade || 'N/A'} color={
                        data.seed_grade === 'A' ? 'success' : 
                        data.seed_grade === 'B' ? 'warning' : 'default'
                      } />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Umur</strong></TableCell>
                    <TableCell>{data.seed_age ? `${data.seed_age} hari` : 'N/A'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Jenis Udang</strong></TableCell>
                    <TableCell>
                      {data.shrimp_type === 'vaname' ? 'Vaname' : 
                       data.shrimp_type === 'windu' ? 'Windu' : 'N/A'}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Informasi Pakan */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <Restaurant sx={{ mr: 1 }} /> Informasi Pakan
            </Typography>
            {data.detailed_feed_records && data.detailed_feed_records.length > 0 ? (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Tanggal</TableCell>
                      <TableCell>Jenis Pakan</TableCell>
                      <TableCell>Rencana (kg)</TableCell>
                      <TableCell>Realisasi (kg)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.detailed_feed_records.map((record, index) => (
                      <TableRow key={index}>
                        <TableCell>{new Date(record.feed_date).toLocaleDateString()}</TableCell>
                        <TableCell>{record.feed_type}</TableCell>
                        <TableCell>{record.planned_quantity}</TableCell>
                        <TableCell>{record.actual_quantity || 'N/A'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Typography variant="body2">Data pakan tidak tersedia</Typography>
            )}
          </CardContent>
        </Card>

        {/* Informasi Panen */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <Agriculture sx={{ mr: 1 }} /> Informasi Panen
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell><strong>Kuantitas Order</strong></TableCell>
                    <TableCell>{data.quantity_kg} kg</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Harga per kg</strong></TableCell>
                    <TableCell>Rp{data.price_per_kg?.toLocaleString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Total Harga</strong></TableCell>
                    <TableCell>Rp{data.total_price?.toLocaleString()}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Box>
    );
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Traceability - Lacak Asal Usul Produk
      </Typography>

      {orders.length === 0 ? (
        <Alert severity="info">Belum ada order untuk dilacak</Alert>
      ) : (
        orders.map((order) => (
          <Accordion 
            key={order.id} 
            expanded={expandedOrder === order.id}
            onChange={() => handleAccordionChange(order.id)}
            sx={{ mb: 2 }}
          >
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="subtitle1">
                    Order #{order.id} - {order.farmer_name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {order.quantity_kg} kg • Rp{order.total_price?.toLocaleString()}
                  </Typography>
                </Box>
                <Chip 
                  label={order.status} 
                  color={
                    order.status === 'completed' ? 'success' :
                    order.status === 'delivered' ? 'primary' :
                    order.status === 'shipped' ? 'info' :
                    order.status === 'approved' ? 'warning' : 'default'
                  } 
                />
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Stepper activeStep={getActiveStep(order)} sx={{ mb: 3 }}>
                {getStatusSteps().map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              {loading[order.id] ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                  <CircularProgress />
                </Box>
              ) : (
                renderTraceabilityContent(traceabilityData[order.id])
              )}
            </AccordionDetails>
          </Accordion>
        ))
      )}
    </Box>
  );
};

export default Traceability;