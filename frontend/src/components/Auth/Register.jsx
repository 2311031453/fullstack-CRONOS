// src/components/Auth/Register.jsx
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
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem,
  InputAdornment,
  IconButton,
  Divider,
  Fade
} from '@mui/material';
import { 
  Visibility, 
  VisibilityOff, 
  Person, 
  Email, 
  Lock, 
  Assignment,
  Login,
  Badge
} from '@mui/icons-material';
import { styled, keyframes } from '@mui/system';

// Animations
const floatAnimation = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
  100% { transform: translateY(0px); }
`;

const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

// Styled Components
const RegisterContainer = styled(Container)(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #D5F1D6FFF 0%, #D5F1D6FF 100%)',
  padding: theme.spacing(2),
}));

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(5),
  maxWidth: 500,
  width: '100%',
  borderRadius: '20px',
  background: '#D5F1D6FF',
  backdropFilter: 'blur(10px)',
  boxShadow: '#D5F1D6FF',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
  },
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(3),
  },
}));

const Title = styled(Typography)(({ theme }) => ({
  background: 'linear-gradient(45deg, #388E3C 0%, #1B5E20 100%)',
  backgroundSize: '200% 200%',
  animation: `${gradientAnimation} 3s ease infinite`,
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontWeight: 'bold',
  textAlign: 'center',
  marginBottom: theme.spacing(1),
  fontSize: '2.5rem !important',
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
        borderColor: '#388E3C',
      },
    },
    '&.Mui-focused': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#388E3C',
        borderWidth: 2,
      },
    },
  },
}));

const StyledSelect = styled(FormControl)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    transition: 'all 0.3s ease',
    '&:hover': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#388E3C',
      },
    },
    '&.Mui-focused': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#388E3C',
        borderWidth: 2,
      },
    },
  },
}));

const RegisterButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(135deg, #C4E4C5FF 0%, #DBF020FF 100%)',
  borderRadius: '12px',
  padding: '15px 30px',
  fontSize: '1.1rem',
  fontWeight: 'bold',
  textTransform: 'none',
  boxShadow: '0 8px 25px rgba(56, 142, 60, 0.3)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 12px 35px rgba(56, 142, 60, 0.4)',
    background: 'linear-gradient(135deg, #1B5E20 0%, #388E3C 100%)',
  },
  '&:active': {
    transform: 'translateY(0)',
  },
}));

const AssignmentIcon = styled(Assignment)(({ theme }) => ({
  animation: `${floatAnimation} 2s ease-in-out infinite`,
  marginRight: theme.spacing(1),
  color: '#388E3C',
}));

const LoginButton = styled(Button)(({ theme }) => ({
  textTransform: 'none',
  fontWeight: '500',
  color: '#1B5E20',
  '&:hover': {
    backgroundColor: 'rgba(27, 94, 32, 0.1)',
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

const RoleChip = styled(Box)(({ theme, selected }) => ({
  padding: theme.spacing(1),
  borderRadius: '10px',
  border: `2px solid ${selected ? '#388E3C' : '#e0e0e0'}`,
  backgroundColor: selected ? 'rgba(56, 142, 60, 0.1)' : 'transparent',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  textAlign: 'center',
  '&:hover': {
    borderColor: '#388E3C',
    backgroundColor: 'rgba(56, 142, 60, 0.05)',
  },
}));

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('client');
  const { register, authError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { success } = await register(name, email, password, role);
      if (success) {
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      console.error('Registration error:', err);
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
  };

  return (
    <RegisterContainer maxWidth={false}>
      <Fade in={true} timeout={800}>
        <StyledPaper elevation={24}>
          <Box textAlign="center" mb={4}>
            <Title variant="h2">
              Gabung CRONOS
            </Title>
            <Subtitle variant="h6">
              Buat Akun adan mulai bisnismu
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
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person sx={{ color: '#388E3C' }} />
                  </InputAdornment>
                ),
              }}
              placeholder="Enter your full name"
            />
            
            <StyledTextField
              fullWidth
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: '#388E3C' }} />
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
                    <Lock sx={{ color: '#388E3C' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={handleClickShowPassword}
                      edge="end"
                      sx={{ color: '#388E3C' }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              placeholder="Create a strong password"
            />

            <Typography variant="subtitle2" gutterBottom sx={{ mb: 2, color: '#666' }}>
              Pilih Role:
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
              <RoleChip 
                selected={role === 'client'}
                onClick={() => handleRoleSelect('client')}
                sx={{ flex: 1 }}
              >
                <Badge sx={{ color: role === 'client' ? '#1B5E20' : '#666', mb: 1 }} />
                <Typography variant="body2" fontWeight={role === 'client' ? 'bold' : 'normal'}>
                  Klien
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Buat Order dan Trace Produk
                </Typography>
              </RoleChip>

              <RoleChip 
                selected={role === 'farmer'}
                onClick={() => handleRoleSelect('farmer')}
                sx={{ flex: 1 }}
              >
                <Badge sx={{ color: role === 'farmer' ? '#1B5E20' : '#666', mb: 1 }} />
                <Typography variant="body2" fontWeight={role === 'farmer' ? 'bold' : 'normal'}>
                  Petambak
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Manajemen Stok dan Order
                </Typography>
              </RoleChip>
            </Box>

            <RegisterButton
              fullWidth
              type="submit"
              size="large"
              startIcon={<AssignmentIcon />}
              sx={{ mt: 2, mb: 3 }}
            >
              Buat Akun
            </RegisterButton>

            <Divider sx={{ my: 3 }}>Sudah punya Akun?</Divider>

            <Box textAlign="center">
              <LoginButton
                onClick={() => navigate('/login')}
                startIcon={<Login />}
                size="large"
              >
                Masuk ke Akun yang sudah ada
              </LoginButton>
            </Box>
          </Box>
        </StyledPaper>
      </Fade>
    </RegisterContainer>
  );
};

export default Register;