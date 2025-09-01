// src/components/Auth/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Container, 
  Paper,
  InputAdornment,
  IconButton,
  Divider,
  Fade
} from '@mui/material';
import { 
  Visibility, 
  VisibilityOff, 
  Email, 
  Lock, 
  AccountCircle,
  RocketLaunch 
} from '@mui/icons-material';
import { styled, keyframes } from '@mui/system';

// Animations
const floatAnimation = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
`;

const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

// Styled Components
const LoginContainer = styled(Container)(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #D5F1D6FFF 0%, #D5F1D6FF 100%)',
  padding: theme.spacing(2),
}));

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(5),
  maxWidth: 450,
  width: '100%',
  borderRadius: '20px',
  background: '#D5F1D6FF',
  backdropFilter: 'blur(10px)',
  boxShadow: '#D5F1D6FF',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '#D5F1D6FF',
  },
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(3),
  },
}));

const LogoText = styled(Typography)(({ theme }) => ({
  background: 'linear-gradient(45deg, #2E7D32 0%, #4CAF50 50%, #66BB6A 100%)',
  backgroundSize: '200% 200%',
  animation: `${gradientAnimation} 3s ease infinite`,
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontWeight: 'bold',
  textAlign: 'center',
  marginBottom: theme.spacing(1),
  fontSize: '3rem !important',
  textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
}));

const Subtitle = styled(Typography)(({ theme }) => ({
  textAlign: 'center',
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(4),
  fontWeight: 300,
  fontSize: '1.1rem',
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    transition: 'all 0.3s ease',
    '&:hover': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#2E7D32',
      },
    },
    '&.Mui-focused': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#2E7D32',
        borderWidth: 2,
      },
    },
  },
}));

const LoginButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(135deg, #C4E4C5FF 0%, #DBF020FF 100%)',
  borderRadius: '12px',
  padding: '15px 30px',
  fontSize: '1.1rem',
  fontWeight: 'bold',
  textTransform: 'none',
  boxShadow: '0 8px 25px rgba(46, 125, 50, 0.3)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 12px 35px rgba(46, 125, 50, 0.4)',
    background: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%)',
  },
  '&:active': {
    transform: 'translateY(0)',
  },
}));

const RocketIcon = styled(RocketLaunch)(({ theme }) => ({
  animation: `${floatAnimation} 2s ease-in-out infinite`,
  marginRight: theme.spacing(1),
  color: '#0B700EFF',
}));

const RegisterButton = styled(Button)(({ theme }) => ({
  textTransform: 'none',
  fontWeight: '500',
  color: '#2E7D32',
  '&:hover': {
    backgroundColor: 'rgba(46, 125, 50, 0.1)',
    transform: 'translateY(-1px)',
  },
  transition: 'all 0.2s ease',
}));

const ErrorAlert = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
  color: 'white',
  padding: theme.spacing(1.5),
  borderRadius: '12px',
  marginBottom: theme.spacing(2),
  textAlign: 'center',
  fontWeight: '500',
  boxShadow: '0 4px 15px rgba(244, 67, 54, 0.3)',
}));

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, authError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { success, user } = await login(email, password);
      if (success && user?.role) {
        navigate(`/${user.role}`);
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <LoginContainer maxWidth={false}>
      <Fade in={true} timeout={800}>
        <StyledPaper elevation={24}>
          <Box textAlign="center" mb={4}>
            <LogoText variant="h2">
              CRONOS
            </LogoText>
            <Subtitle variant="h6">
              CRUSTACEAN ORIGIN NETWORK OVERSIGHT SYSTEM
            </Subtitle>
          </Box>

          {authError && (
            <ErrorAlert>
              <Typography variant="body2">
                {authError}
              </Typography>
            </ErrorAlert>
          )}
          
          <Box component="form" onSubmit={handleSubmit}>
            <StyledTextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: '#2E7D32' }} />
                  </InputAdornment>
                ),
              }}
              placeholder="Enter your email address"
            />
            
            <StyledTextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: '#2E7D32' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={handleClickShowPassword}
                      edge="end"
                      sx={{ color: '#2E7D32' }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              placeholder="Enter your password"
            />

            <LoginButton
              fullWidth
              type="submit"
              size="large"
              startIcon={<RocketIcon />}
              sx={{ mt: 2, mb: 3 }}
            >
              Masuk
            </LoginButton>

            <Divider sx={{ my: 3 }}>Atau</Divider>

            <Box textAlign="center">
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Belum punya Akun?
              </Typography>
              <RegisterButton
                onClick={() => navigate('/register')}
                startIcon={<AccountCircle />}
                size="large"
              >
                Buat Akun baru
              </RegisterButton>
            </Box>
          </Box>
        </StyledPaper>
      </Fade>
    </LoginContainer>
  );
};

export default Login;