import axios from '../../config/axios';

const getAppointments = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.date) params.append('date', filters.date);
  if (filters.doctor) params.append('doctor', filters.doctor);
  if (filters.patient) params.append('patient', filters.patient);
  if (filters.status) params.append('status', filters.status);
  
  const response = await axios.get(`/appointments?${params.toString()}`);
  return response.data;
};

const getAppointment = async (id) => {
  const response = await axios.get(`/appointments/${id}`);
  return response.data;
};

const createAppointment = async (appointmentData) => {
  const response = await axios.post('/appointments', appointmentData);
  return response.data;
};

const updateAppointment = async (id, appointmentData) => {
  const response = await axios.put(`/appointments/${id}`, appointmentData);
  return response.data;
};

const deleteAppointment = async (id) => {
  const response = await axios.delete(`/appointments/${id}`);
  return response.data;
};

const appointmentService = {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment
};

export default appointmentService;
