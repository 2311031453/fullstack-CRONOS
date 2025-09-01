// src/components/Homepage.jsx
import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { styled, keyframes } from '@mui/system';
import Logo from '../assets/Logo.png'; // Import gambar Logo

// Membuat animasi berputar
const rotate = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

const HomeContainer = styled(Container)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '80vh',
  textAlign: 'center',
  padding: '20px'
});

const ButtonGroup = styled(Box)({
  display: 'flex',
  gap: '20px',
  marginTop: '40px',
  flexWrap: 'wrap',
  justifyContent: 'center',
  '@media (max-width: 600px)': {
    flexDirection: 'column',
    alignItems: 'center'
  }
});

const HomeButton = styled(Button)(({ theme }) => ({
  minWidth: '200px',
  padding: '15px 30px',
  fontSize: '1.1rem',
  fontWeight: 'bold',
  borderRadius: '25px',
  boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 6px 12px rgba(0,0,0,0.3)'
  },
  '@media (max-width: 600px)': {
    minWidth: '250px'
  }
}));

const RotatingLogo = styled('img')({
  maxWidth: '200px',
  height: 'auto',
  marginBottom: '30px',
  animation: `${rotate} 15s linear infinite`,
  transition: 'animation-duration 0.3s ease',
  '&:hover': {
    animation: `${rotate} 3s linear infinite`,
    cursor: 'pointer'
  },
  '@media (max-width: 600px)': {
    maxWidth: '150px',
    marginBottom: '20px'
  }
});

const Title = styled(Typography)(({ theme }) => ({
  fontWeight: 'bold',
  marginBottom: theme.spacing(4),
  background: 'linear-gradient(45deg, #2E7D32 30%, #4CAF50 90%)',
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
  '@media (max-width: 600px)': {
    fontSize: '2.5rem !important'
  }
}));

const Subtitle = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(2),
  fontWeight: '500',
  '@media (max-width: 600px)': {
    fontSize: '1.1rem !important',
    textAlign: 'center'
  }
}));

const Description = styled(Typography)(({ theme }) => ({
  maxWidth: '800px',
  marginBottom: theme.spacing(4),
  lineHeight: '1.6',
  color: theme.palette.text.secondary,
  fontSize: '1.1rem',
  '@media (max-width: 600px)': {
    fontSize: '1rem',
    padding: '0 10px'
  }
}));

const Homepage = () => {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    // Optional: Tambahkan efek klik jika diinginkan
    console.log('Logo clicked!');
  };

  return (
    <HomeContainer maxWidth="lg">
      {/* Logo dengan animasi berputar */}
      <RotatingLogo 
        src={Logo} 
        alt="CRONOS Logo"
        onClick={handleLogoClick}
      />
      
      <Title variant="h2" gutterBottom>
        CRONOS
      </Title>
      
      <Subtitle variant="h5" gutterBottom>
        CRUSTACEAN ORIGIN NETWORK OVERSIGHT SYSTEM
      </Subtitle>
      
      <Description variant="body1">
      Sistem manajemen terintegrasi untuk operasional budidaya udang Anda, menggabungkan otomatisasi dan ketertelusuran demi produktivitas optimal
      </Description>

      <ButtonGroup>
        <HomeButton 
          variant="contained" 
          color="success"
          onClick={() => navigate('/login')}
          size="large"
        >
          Masuk
        </HomeButton>
        
        <HomeButton 
          variant="contained" 
          color="primary"
          onClick={() => navigate('/register')}
          size="large"
        >
           Buat Akun
        </HomeButton>
        
        <HomeButton 
          variant="outlined" 
          color="success"
          onClick={() => navigate('/about')}
          size="large"
        >
           Fitur Spesial
        </HomeButton>
      </ButtonGroup>

      {/* Additional info section */}
      <Box sx={{ mt: 6, p: 3, backgroundColor: 'rgba(46, 125, 50, 0.05)', borderRadius: '15px' }}>
        <Typography variant="h6" gutterBottom color="success.main">
          Kenapa memilih CRONOS?
        </Typography>
        <Typography variant="body2" color="textSecondary">
          • User Friendly  
          • Gratis  • Menggunakan teknologi website developement yang modern 
        </Typography>
      </Box>
    </HomeContainer>
  );
};

export default Homepage;