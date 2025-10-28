import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// 🔒 Add auth token (user or admin) to every request
api.interceptors.request.use(
  (config) => {
    // Try to get admin first, then user
    const adminInfo = localStorage.getItem('adminInfo');
    const userInfo = localStorage.getItem('userInfo');

    let token = null;

    if (adminInfo) {
      token = JSON.parse(adminInfo).token;
    } else if (userInfo) {
      token = JSON.parse(userInfo).token;
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ⚙️ Handle errors nicely
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      throw new Error(error.response.data.message || 'An error occurred');
    } else if (error.request) {
      throw new Error('Unable to connect to the server. Please check your connection.');
    } else {
      throw new Error('An error occurred while setting up the request.');
    }
  }
);

export default api;
