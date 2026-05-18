import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import patientService from './patientService';

const PatientForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: 'Unknown',
    address: { street: '', city: '', state: '', zipCode: '' }
  });

  const [loading, setLoading] = useState(isEditMode);

  useEffect(() => {
    if (isEditMode) {
      const fetchPatient = async () => {
        try {
          const res = await patientService.getPatient(id);
          const patient = res.data;
          // Format date for input[type="date"]
          const formattedDate = patient.dateOfBirth ? new Date(patient.dateOfBirth).toISOString().split('T')[0] : '';
          
          setFormData({
            ...patient,
            dateOfBirth: formattedDate,
            address: patient.address || { street: '', city: '', state: '', zipCode: '' }
          });
        } catch (err) {
          showToast('Failed to fetch patient details.', 'error');
        } finally {
          setLoading(false);
        }
      };
      fetchPatient();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: { ...prev.address, [addressField]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (isEditMode) {
        await patientService.updatePatient(id, formData);
        showToast('Patient details updated successfully!', 'success');
      } else {
        await patientService.createPatient(formData);
        showToast('New patient registered successfully!', 'success');
      }
      navigate('/patients');
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to save patient records.';
      showToast(errMsg, 'error');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading patient workspace...</div>;

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">{isEditMode ? 'Edit Patient' : 'Add New Patient'}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
            <input required type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Last Name *</label>
            <input required type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone *</label>
            <input required type="text" name="phone" value={formData.phone} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth *</label>
            <input required type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Gender *</label>
            <select name="gender" value={formData.gender} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500 bg-white">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Blood Group</label>
            <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500 bg-white">
              <option value="Unknown">Unknown</option>
              <option value="A+">A+</option><option value="A-">A-</option>
              <option value="B+">B+</option><option value="B-">B-</option>
              <option value="AB+">AB+</option><option value="AB-">AB-</option>
              <option value="O+">O+</option><option value="O-">O-</option>
            </select>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6">
          <h3 className="text-lg font-medium text-slate-900 mb-4">Address Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Street</label>
              <input type="text" name="address.street" value={formData.address.street} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
              <input type="text" name="address.city" value={formData.address.city} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
              <input type="text" name="address.state" value={formData.address.state} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ZIP Code</label>
              <input type="text" name="address.zipCode" value={formData.address.zipCode} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-6">
          <button type="button" onClick={() => navigate('/patients')} className="px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded">Cancel</button>
          <button type="submit" className="px-4 py-2 text-white bg-teal-600 hover:bg-teal-700 rounded font-semibold">Save Patient</button>
        </div>
      </form>
    </div>
  );
};

export default PatientForm;
