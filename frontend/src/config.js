// API Configuration
// Auto-detect the correct API URL based on current location
const getApiUrl = () => {
  // If we have an environment variable, use it
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // If we're on localhost, use localhost
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:5000/api';
  }
  
  // If we're on a mobile device or different IP, use the same hostname but port 5000
  return `http://${window.location.hostname}:5000/api`;
};

export const API_URL = getApiUrl();

// Default customer and merchant IDs for demo
export const DEFAULT_CUSTOMER_ID = 'CUSTOMER_001';
export const DEFAULT_MERCHANT_ID = 'MERCHANT_001';

// Socket configuration - same logic as API_URL
const getSocketUrl = () => {
  if (process.env.REACT_APP_SOCKET_URL) {
    return process.env.REACT_APP_SOCKET_URL;
  }
  
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:5000';
  }
  
  return `http://${window.location.hostname}:5000`;
};

export const SOCKET_URL = getSocketUrl();
