//src/components/Shared/Header.jsx
import React, { useState } from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton, 
  Box, 
  Button,
  Chip,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Fade
} from '@mui/material';
import { 
  PowerSettingsNew, 
  AccountCircle, 
  Home 
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { styled, keyframes } from '@mui/system';
import LogoutDialog from './LogoutDialog';

// Animasi gradient text
const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

// Styled components
const GradientText = styled(Typography)(({ theme }) => ({
  background: 'linear-gradient(45deg, #DCF7DDFF 0%, #8BE88EFF 50%, #C4F407FF 100%)',
  backgroundSize: '200% 200%',
  animation: `${gradientAnimation} 3s ease infinite`,
  backgroundClip: 'text',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  fontWeight: 'bold',
  textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'scale(1.05)',
    textShadow: '3px 3px 6px rgba(0,0,0,0.2)'
  }
}));

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  background: 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)',
  boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
  backdropFilter: 'blur(10px)',
  borderRadius: '0 0 15px 15px',
  margin: '0 10px',
  width: 'calc(100% - 20px)',
  maxWidth: 'none'
}));

const NavButton = styled(Button)(({ theme }) => ({
  color: 'white',
  fontWeight: '500',
  borderRadius: '20px',
  padding: '8px 20px',
  margin: '0 5px',
  transition: 'all 0.3s ease',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
  }
}));

const UserChip = styled(Chip)(({ theme }) => ({
  backgroundColor: 'rgba(255, 255, 255, 0.2)',
  color: 'white',
  border: '2px solid rgba(255, 255, 255, 0.3)',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  '&:hover': {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    transform: 'scale(1.05)'
  }
}));

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [openDialog, setOpenDialog] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

  const handleLogoutClick = () => {
    setOpenDialog(true);
    handleCloseMenu();
  };

  const handleConfirmLogout = () => {
    logout();
    navigate('/login');
    setOpenDialog(false);
  };

  const handleUserMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleNavigation = (path) => {
    navigate(path);
    handleCloseMenu();
  };

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin': return '#4CAF50';
      case 'farmer': return '#388E3C';
      case 'client': return '#2E7D32';
      default: return '#26792EFF';
    }
  };

  return (
    <>
      <StyledAppBar position="static">
        <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
          {/* Logo and Navigation */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <GradientText 
              variant="h4" 
              onClick={() => navigate('/')}
              sx={{ 
                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                mr: 2
              }}
            >
              CRONOS
            </GradientText>
            
            {user && (
              <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
                <NavButton
                  startIcon={<Home />}
                  onClick={() => navigate(`/${user.role}`)}
                  variant={location.pathname === `/${user.role}` ? 'contained' : 'text'}
                >
                  Dashboard
                </NavButton>
              </Box>
            )}
          </Box>

          {/* User Section */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {user ? (
              <>
                <UserChip
                  avatar={
                    <Avatar 
                      sx={{ 
                        bgcolor: getRoleColor(user.role),
                        fontSize: '0.8rem'
                      }}
                    >
                      {user.name?.charAt(0)?.toUpperCase()}
                    </Avatar>
                  }
                  label={
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                        {user.name}
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9 }}>
                        {user.role}
                      </Typography>
                    </Box>
                  }
                  onClick={handleUserMenuClick}
                />
                
                <IconButton 
                  color="inherit" 
                  onClick={handleLogoutClick}
                  sx={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    '&:hover': { 
                      backgroundColor: 'rgba(255, 255, 255, 0.3)',
                      transform: 'scale(1.1)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                  title="Logout"
                >
                  <PowerSettingsNew />
                </IconButton>

                {/* User Menu */}
                <Menu
                  anchorEl={anchorEl}
                  open={openMenu}
                  onClose={handleCloseMenu}
                  TransitionComponent={Fade}
                  PaperProps={{
                    sx: {
                      mt: 1.5,
                      minWidth: 200,
                      borderRadius: '15px',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                      background: 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)',
                      color: 'white'
                    }
                  }}
                >
                  <MenuItem onClick={handleLogoutClick} sx={{ color: 'white' }}>
                    <PowerSettingsNew sx={{ mr: 2 }} />
                    Keluar
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <NavButton
                  onClick={() => navigate('/login')}
                  variant={location.pathname === '/login' ? 'contained' : 'text'}
                >
                  Masuk
                </NavButton>
                <NavButton
                  onClick={() => navigate('/register')}
                  variant={location.pathname === '/register' ? 'contained' : 'text'}
                  sx={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.3)' }
                  }}
                >
                  Buat Akun
                </NavButton>
              </Box>
            )}
          </Box>
        </Toolbar>
      </StyledAppBar>
      
      <LogoutDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
};

export default Header;