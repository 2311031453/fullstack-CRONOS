//src/theme.js
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#0C9521FF', // Green
      light: '#CDE0CEFF',
      dark: '#1B5E20',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#388E3C', // Green
      light: '#66BB6A',
      dark: '#2E7D32',
      contrastText: '#ffffff',
    },
    success: {
      main: '#2E7D32',
      light: '#4CAF50',
      dark: '#1B5E20',
      contrastText: '#ffffff',
    },
    background: {
      default: '#D0EAD0FF',
      paper: '#ffffff',
    },
    text: {
      primary: '#2E7D32',
      secondary: '#388E3C',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
      color: '#2E7D32',
    },
    h5: {
      fontWeight: 500,
      color: '#388E3C',
    },
    h6: {
      fontWeight: 500,
      color: '#4CAF50',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          padding: '8px 16px',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 12px rgba(46, 125, 50, 0.1)',
          transition: 'transform 0.3s, box-shadow 0.3s',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 16px rgba(46, 125, 50, 0.15)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)',
        },
      },
    },
  },
});

export default theme;