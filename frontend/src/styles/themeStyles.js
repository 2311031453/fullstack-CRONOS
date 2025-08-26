//src/styles/themeStyles.js
export const themeStyles = {
    palette: {
      primary: {
        main: '#FFFFFFFF',
        light: '#1ADBD1FF',
        dark: '#2980b9',
        contrastText: '#fff',
      },
      secondary: {
        main: '#2ecc71',
        light: '#58d68d',
        dark: '#27ae60',
        contrastText: '#fff',
      },
      error: {
        main: '#e74c3c',
        light: '#ec7063',
        dark: '#c0392b',
        contrastText: '#fff',
      },
      warning: {
        main: '#f39c12',
        light: '#f5b041',
        dark: '#d35400',
        contrastText: '#fff',
      },
      info: {
        main: '#3498db',
        light: '#5dade2',
        dark: '#2980b9',
        contrastText: '#fff',
      },
      success: {
        main: '#2ecc71',
        light: '#58d68d',
        dark: '#27ae60',
        contrastText: '#fff',
      },
      background: {
        default: '#f5f7fa',
        paper: '#fff',
      },
      text: {
        primary: '#2c3e50',
        secondary: '#7f8c8d',
        disabled: '#bdc3c7',
      },
    },
    typography: {
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      h1: {
        fontSize: '2.5rem',
        fontWeight: 700,
      },
      h2: {
        fontSize: '2rem',
        fontWeight: 700,
      },
      h3: {
        fontSize: '1.75rem',
        fontWeight: 700,
      },
      h4: {
        fontSize: '1.5rem',
        fontWeight: 700,
      },
      h5: {
        fontSize: '1.25rem',
        fontWeight: 700,
      },
      h6: {
        fontSize: '1rem',
        fontWeight: 700,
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
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
          },
        },
      },
    },
  };