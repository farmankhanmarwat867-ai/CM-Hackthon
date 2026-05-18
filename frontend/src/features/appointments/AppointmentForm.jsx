import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import appointmentService from './appointmentService';
import axios from '../../config/axios'; // direct axios to fetch patients/doctors for dropdowns

const AppointmentForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    patient: '',
    doctor: '',
    date: '',
    time: '09:00 AM',
    reason: '',
    notes: '',
    status: 'pending'
  });

  useEffect(() => {
    const loadDependencies = async () => {
      try {
        const [patientsRes] = await Promise.all([
          axios.get('/patients?limit=100'),
        ]);
        setPatients(patientsRes.data.data);
      } catch (err) {
        console.error(err);
        showToast('Failed to load clinic dependencies.', 'error');
      }
    };

    const loadAppointment = async () => {
      if (isEditMode) {
        try {
          const res = await appointmentService.getAppointment(id);
          const apt = res.data;
          setFormData({
            patient: apt.patient._id,
            doctor: apt.doctor._id,
            date: new Date(apt.date).toISOString().split('T')[0],
            time: apt.time,
            reason: apt.reason,
            notes: apt.notes,
            status: apt.status
          });
        } catch (err) {
          showToast('Failed to load appointment details.', 'error');
        }
      }
    };

    Promise.all([loadDependencies(), loadAppointment()]).finally(() => setLoading(false));
  }, [id, isEditMode]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditMode) {
        await appointmentService.updateAppointment(id, formData);
        showToast('Appointment details updated successfully!', 'success');
      } else {
        await appointmentService.createAppointment(formData);
        showToast('Appointment booked successfully!', 'success');
      }
      navigate('/appointments');
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to save appointment.';
      showToast(errMsg, 'error');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading appointment workspace...</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">{isEditMode ? 'Edit Appointment' : 'Book New Appointment'}</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Patient *</label>
            <select required name="patient" value={formData.patient} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 bg-white">
              <option value="">Select a patient</option>
              {patients.map(p => (
                <option key={p._id} value={p._id}>{p.firstName} {p.lastName} - {p.phone}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Doctor ID *</label>
            <input required type="text" name="doctor" placeholder="Paste Doctor ObjectId" value={formData.doctor} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500" title="Since there's no user list endpoint, paste the doctor's mongo ID here" />
            <p className="text-xs text-slate-400 mt-1">Temporary: Paste Doctor Mongo ID</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Date *</label>
            <input required type="date" name="date" value={formData.date} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Time *</label>
            <select required name="time" value={formData.time} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 bg-white">
              {['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','01:00 PM','01:30 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Reason for Visit *</label>
            <input required type="text" name="reason" value={formData.reason} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500" placeholder="E.g., Routine Checkup, Back Pain" />
          </div>
          {isEditMode && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
              <select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 bg-white">
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          )}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Additional Notes</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} rows="3" className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500" placeholder="Any specific requirements..." />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <button type="button" onClick={() => navigate('/appointments')} className="px-4 py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded">Cancel</button>
          <button type="submit" className="px-4 py-2 text-white bg-teal-600 hover:bg-teal-700 rounded font-semibold">Save Appointment</button>
        </div>
      </form>
    </div>
  );
};

export default AppointmentForm;
