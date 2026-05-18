import axios from '../../config/axios';

// Register user
const register = async (userData) => {
  const response = await axios.post('/auth/register', userData);
  if (response.data) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

// Login user
const login = async (userData) => {
  const response = await axios.post('/auth/login', userData);
  if (response.data) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

// Logout user
const logout = () => {
  localStorage.removeItem('token');
};

// Get current user
const getMe = async () => {
  const response = await axios.get('/auth/me');
  return response.data;
};

const authService = {
  register,
  login,
  logout,
  getMe,
};

export default authService;
