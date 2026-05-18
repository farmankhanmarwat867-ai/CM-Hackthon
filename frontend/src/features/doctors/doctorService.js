import axios from '../../config/axios';

const getDoctors = async () => {
  const response = await axios.get('/users/doctors');
  return response.data;
};

const getDoctor = async (id) => {
  const response = await axios.get(`/users/doctors/${id}`);
  return response.data;
};

const createDoctor = async (doctorData) => {
  const response = await axios.post('/users/doctors', doctorData);
  return response.data;
};

const updateDoctor = async (id, doctorData) => {
  const response = await axios.put(`/users/doctors/${id}`, doctorData);
  return response.data;
};

const deleteDoctor = async (id) => {
  const response = await axios.delete(`/users/doctors/${id}`);
  return response.data;
};

const doctorService = {
  getDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor
};

export default doctorService;
