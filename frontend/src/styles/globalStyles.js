//src/styles/globalStyles.js
import { GlobalStyles as MuiGlobalStyles } from '@mui/material';

const GlobalStyles = () => (
  <MuiGlobalStyles
    styles={{
      '*': {
        margin: 0,
        padding: 0,
        boxSizing: 'border-box',
      },
      html: {
        '-webkit-font-smoothing': 'antialiased',
        '-moz-osx-font-smoothing': 'grayscale',
        height: '100%',
        width: '100%',
      },
      body: {
        height: '100%',
        width: '100%',
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        lineHeight: 1.5,
        backgroundColor: '#f5f9f5',
        color: '#2E7D32',
      },
      '#root': {
        height: '100%',
        width: '100%',
      },
      a: {
        textDecoration: 'none',
        color: '#2E7D32',
        '&:hover': {
          color: '#1B5E20',
        },
      },
      'input::-webkit-outer-spin-button, input::-webkit-inner-spin-button': {
        '-webkit-appearance': 'none',
        margin: 0,
      },
      'input[type=number]': {
        '-moz-appearance': 'textfield',
      },
      '.MuiButton-containedPrimary': {
        background: 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)',
        '&:hover': {
          background: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%)',
        },
      },
      '.MuiButton-containedSuccess': {
        background: 'linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)',
        '&:hover': {
          background: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%)',
        },
      },
    }}
  />
);

export default GlobalStyles;