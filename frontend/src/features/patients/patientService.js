import axios from '../../config/axios';

const getPatients = async (page = 1, search = '') => {
  const response = await axios.get(`/patients?page=${page}&limit=10&search=${search}`);
  return response.data;
};

const getPatient = async (id) => {
  const response = await axios.get(`/patients/${id}`);
  return response.data;
};

const createPatient = async (patientData) => {
  const response = await axios.post('/patients', patientData);
  return response.data;
};

const updatePatient = async (id, patientData) => {
  const response = await axios.put(`/patients/${id}`, patientData);
  return response.data;
};

const deletePatient = async (id) => {
  const response = await axios.delete(`/patients/${id}`);
  return response.data;
};

const addMedicalHistory = async (id, historyData) => {
  const response = await axios.post(`/patients/${id}/history`, historyData);
  return response.data;
};

const patientService = {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  addMedicalHistory
};

export default patientService;
