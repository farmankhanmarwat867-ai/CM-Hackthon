import axios from '../../config/axios';

const getPrescriptions = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.patientId) params.append('patientId', filters.patientId);
  if (filters.doctorId) params.append('doctorId', filters.doctorId);
  if (filters.all) params.append('all', filters.all);

  const response = await axios.get(`/prescriptions?${params.toString()}`);
  return response.data;
};

const getPrescription = async (id) => {
  const response = await axios.get(`/prescriptions/${id}`);
  return response.data;
};

const createPrescription = async (prescriptionData) => {
  const response = await axios.post('/prescriptions', prescriptionData);
  return response.data;
};

const deletePrescription = async (id) => {
  const response = await axios.delete(`/prescriptions/${id}`);
  return response.data;
};

const downloadPrescriptionPDF = async (id) => {
  const response = await axios.get(`/prescriptions/${id}/pdf`, {
    responseType: 'blob'
  });
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `prescription_${id}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.parentNode.removeChild(link);
};

const prescriptionService = {
  getPrescriptions,
  getPrescription,
  createPrescription,
  deletePrescription,
  downloadPrescriptionPDF
};

export default prescriptionService;
