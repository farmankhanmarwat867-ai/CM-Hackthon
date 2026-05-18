import axios from '../../config/axios';

const getAdminAnalytics = async () => {
  const response = await axios.get('/analytics/admin');
  return response.data;
};

const getDoctorAnalytics = async () => {
  const response = await axios.get('/analytics/doctor');
  return response.data;
};

const analyticsService = {
  getAdminAnalytics,
  getDoctorAnalytics
};

export default analyticsService;
