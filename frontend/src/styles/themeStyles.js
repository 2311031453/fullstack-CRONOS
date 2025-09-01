//src/styles/themeStyles.js
export const themeStyles = {
  palette: {
    primary: {
      main: '#2E7D32',
      light: '#4CAF50',
      dark: '#1B5E20',
      contrastText: '#fff',
    },
    secondary: {
      main: '#388E3C',
      light: '#66BB6A',
      dark: '#2E7D32',
      contrastText: '#fff',
    },
    error: {
      main: '#f44336',
      light: '#ef5350',
      dark: '#d32f2f',
      contrastText: '#fff',
    },
    warning: {
      main: '#ff9800',
      light: '#ffb74d',
      dark: '#f57c00',
      contrastText: '#fff',
    },
    info: {
      main: '#2196f3',
      light: '#64b5f6',
      dark: '#1976d2',
      contrastText: '#fff',
    },
    success: {
      main: '#2E7D32',
      light: '#4CAF50',
      dark: '#1B5E20',
      contrastText: '#fff',
    },
    background: {
      default: '#f5f9f5',
      paper: '#fff',
    },
    text: {
      primary: '#B3D2B4FF',
      secondary: '#388E3C',
      disabled: '#bdc3c7',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      color: '#2E7D32',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 700,
      color: '#2E7D32',
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 700,
      color: '#388E3C',
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 700,
      color: '#388E3C',
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 700,
      color: '#4CAF50',
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 700,
      color: '#4CAF50',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 20px rgba(46, 125, 50, 0.05)',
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
};