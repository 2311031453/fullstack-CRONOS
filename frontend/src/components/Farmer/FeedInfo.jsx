//src/components/Farmer/FeedInfo.jsx
import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const FeedInfo = () => {
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Informasi Pakan
      </Typography>
      <Paper sx={{ p: 3, mb: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Jenis Pakan:</strong> Crumble (5-30 days), Pelet (30 days to harvest)
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Jadwal Pakan:</strong> 3 kali per hari pada jam 7 AM, 11 AM, and 4 PM
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Jumlah Sekali Pakan:</strong> 3 kg per pakan
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Asal Benih:</strong> Kalianda
        </Typography>
      </Paper>
    </Box>
  );
};

export default FeedInfo;