//src/components/Homepage.jsx
import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { styled } from '@mui/system';

const HomeContainer = styled(Container)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '80vh',
  textAlign: 'center'
});

const ButtonGroup = styled(Box)({
  display: 'flex',
  gap: '20px',
  marginTop: '40px',
  flexWrap: 'wrap',
  justifyContent: 'center'
});

const HomeButton = styled(Button)({
  minWidth: '200px',
  padding: '15px 30px',
  fontSize: '1.1rem'
});

const Homepage = () => {
  const navigate = useNavigate();

  return (
    <HomeContainer maxWidth="lg">
      <Typography variant="h2" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
        VTS
      </Typography>
      <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
        Vaname Traceability System
      </Typography>
      <Typography variant="body1" sx={{ maxWidth: '800px', mb: 4 }}>
        Integrated management system for your shrimp farming operations, combining automation 
        and traceability for optimal productivity and quality control.
      </Typography>

      <ButtonGroup>
        <HomeButton 
          variant="contained" 
          color="primary"
          onClick={() => navigate('/login')}
        >
          Login
        </HomeButton>
        <HomeButton 
          variant="contained" 
          color="secondary"
          onClick={() => navigate('/register')}
        >
          Register
        </HomeButton>
        <HomeButton 
          variant="outlined" 
          color="primary"
          onClick={() => navigate('/about')}
        >
          Special Features
        </HomeButton>
      </ButtonGroup>
    </HomeContainer>
  );
};

export default Homepage;