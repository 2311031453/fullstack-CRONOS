//src/components/Client/OrderTracking.jsx
import React, { useState } from "react";
import { 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, 
  Button, CircularProgress, Chip, Dialog, DialogTitle, DialogContent, 
  DialogActions, Typography, Box, Stepper, Step, StepLabel 
} from "@mui/material";
import api, { getApiPrefix } from "../../services/api";

const statusColors = {
  pending: "warning",
  approved: "info",
  shipped: "primary",
  delivered: "success",
  completed: "default",
  cancelled: "error",
};

const statusSteps = ['pending', 'approved', 'shipped', 'delivered', 'completed'];

const OrderTracking = ({ orders, fetchOrders }) => {
  const [loadingId, setLoadingId] = useState(null);
  const [trackingDialog, setTrackingDialog] = useState({ open: false, orderId: null, tracking: [] });
  const [activeStep, setActiveStep] = useState({});

  const handleCompleteOrder = async (orderId) => {
    try {
      setLoadingId(orderId);
      const prefix = getApiPrefix();
      await api.put(`${prefix}/orders/${orderId}/complete`);
      await fetchOrders();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingId(null);
    }
  };

  const handleViewTracking = async (orderId) => {
    try {
      const prefix = getApiPrefix();
      const response = await api.get(`${prefix}/orders/${orderId}/tracking`);
      
      // Calculate active step
      const order = orders.find(o => o.id === orderId);
      const currentStatus = order.status;
      const activeStepIndex = statusSteps.indexOf(currentStatus);
      
      setTrackingDialog({
        open: true,
        orderId,
        tracking: response.data
      });
      
      setActiveStep(prev => ({
        ...prev,
        [orderId]: activeStepIndex >= 0 ? activeStepIndex : 0
      }));
    } catch (err) {
      console.error('Failed to fetch tracking:', err);
    }
  };

  return (
    <>
      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Petambak</TableCell>
              <TableCell>Kuantitas (kg)</TableCell>
              <TableCell>Harga / kg</TableCell>
              <TableCell>Total Harga</TableCell>
              <TableCell>Pengiriman</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.length ? (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>{order.farmer_name}</TableCell>
                  <TableCell>{order.quantity_kg}</TableCell>
                  <TableCell>Rp{order.price_per_kg?.toLocaleString()}</TableCell>
                  <TableCell>Rp{order.total_price?.toLocaleString()}</TableCell>
                  <TableCell>{order.delivery_method}</TableCell>
                  <TableCell>
                    <Chip label={order.status} color={statusColors[order.status] || "default"} />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button 
                        variant="outlined" 
                        size="small" 
                        onClick={() => handleViewTracking(order.id)}
                      >
                        Track
                      </Button>
                      {order.status === "delivered" && order.delivery_method === 'delivery' && (
                        <Button 
                          variant="contained" 
                          size="small" 
                          onClick={() => handleCompleteOrder(order.id)} 
                          disabled={loadingId === order.id}
                        >
                          {loadingId === order.id ? <CircularProgress size={24} /> : "Complete"}
                        </Button>
                      )}
                      {order.delivery_method === 'pickup' && order.status === 'approved' && (
                        <Button 
                          variant="contained" 
                          size="small" 
                          onClick={() => handleCompleteOrder(order.id)} 
                          disabled={loadingId === order.id}
                        >
                          {loadingId === order.id ? <CircularProgress size={24} /> : "Pickup Complete"}
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">Order tidak ditemukan</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog 
        open={trackingDialog.open} 
        onClose={() => setTrackingDialog({ open: false, orderId: null, tracking: [] })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Pelacakan Order</DialogTitle>
        <DialogContent>
          {trackingDialog.orderId && (
            <>
              <Stepper activeStep={activeStep[trackingDialog.orderId]} sx={{ mb: 3 }}>
                {statusSteps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>
              
              <Typography variant="h6" gutterBottom>
                Riwayat Pelacakan
              </Typography>
              
              {trackingDialog.tracking.map((track, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                  <Typography variant="subtitle2">
                    <strong>Status:</strong> {track.status}
                  </Typography>
                  {track.location && (
                    <Typography variant="body2">
                      <strong>Lokasi:</strong> {track.location}
                    </Typography>
                  )}
                  {track.notes && (
                    <Typography variant="body2">
                      <strong>Catatan:</strong> {track.notes}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary">
                    {new Date(track.created_at).toLocaleString()}
                  </Typography>
                </Box>
              ))}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTrackingDialog({ open: false, orderId: null, tracking: [] })}>
            Tutup
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default OrderTracking;