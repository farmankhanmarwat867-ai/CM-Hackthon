import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, HelpCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import axios from '../../config/axios';
import prescriptionService from './prescriptionService';

const PrescriptionForm = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [patientId, setPatientId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  
  // Medicines List State
  const [medicines, setMedicines] = useState([]);
  
  // Single Medicine Input State
  const [medInput, setMedInput] = useState({
    name: '',
    dosage: '',
    frequency: '1-0-1',
    duration: '',
    instructions: 'After food'
  });

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await axios.get('/patients?limit=100');
        setPatients(res.data.data);
      } catch (err) {
        console.error('Failed to load patients list:', err);
        showToast('Failed to load patients list.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

  const handleMedInputChange = (e) => {
    setMedInput({ ...medInput, [e.target.name]: e.target.value });
  };

  const handleAddMedicine = (e) => {
    e.preventDefault();
    if (!medInput.name || !medInput.dosage || !medInput.duration) {
      showToast('Please fill out Name, Dosage, and Duration to add medication.', 'warning');
      return;
    }

    setMedicines([...medicines, medInput]);
    setMedInput({
      name: '',
      dosage: '',
      frequency: '1-0-1',
      duration: '',
      instructions: 'After food'
    });
  };

  const handleRemoveMedicine = (index) => {
    const updated = [...medicines];
    updated.splice(index, 1);
    setMedicines(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!patientId) {
      showToast('Please select a patient.', 'warning');
      return;
    }
    if (!diagnosis) {
      showToast('Please provide a diagnosis.', 'warning');
      return;
    }
    if (medicines.length === 0) {
      showToast('Please add at least one medication to the prescription.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await prescriptionService.createPrescription({
        patientId,
        diagnosis,
        medicines,
        notes
      });
      showToast('Prescription generated successfully!', 'success');
      navigate('/prescriptions');
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to save prescription';
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center p-8 text-slate-500 font-medium">Loading patients directory...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">New Prescription</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core details card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 space-y-6">
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">Prescription Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Select Patient *</label>
              <select
                required
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 bg-white"
              >
                <option value="">Choose a patient...</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.firstName} {p.lastName} - DOB: {new Date(p.dateOfBirth).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Diagnosis *</label>
              <textarea
                required
                rows="2"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="E.g., Acute Pharyngitis, Type 2 Diabetes"
                className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Medicine Input */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 space-y-6">
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">Add Medications</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Medicine Name *</label>
              <input
                type="text"
                name="name"
                value={medInput.name}
                onChange={handleMedInputChange}
                placeholder="E.g., Amoxicillin"
                className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Dosage *</label>
              <input
                type="text"
                name="dosage"
                value={medInput.dosage}
                onChange={handleMedInputChange}
                placeholder="E.g., 500mg, 1 tablet"
                className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Frequency *</label>
              <select
                name="frequency"
                value={medInput.frequency}
                onChange={handleMedInputChange}
                className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 text-sm bg-white"
              >
                <option value="1-0-0">1-0-0 (Once daily, Morning)</option>
                <option value="0-1-0">0-1-0 (Once daily, Afternoon)</option>
                <option value="0-0-1">0-0-1 (Once daily, Night)</option>
                <option value="1-0-1">1-0-1 (Twice daily)</option>
                <option value="1-1-1">1-1-1 (Three times daily)</option>
                <option value="PRN">PRN (As needed)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration *</label>
              <input
                type="text"
                name="duration"
                value={medInput.duration}
                onChange={handleMedInputChange}
                placeholder="E.g., 5 days, 1 month"
                className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Special Instructions</label>
              <input
                type="text"
                name="instructions"
                value={medInput.instructions}
                onChange={handleMedInputChange}
                placeholder="E.g., After food, avoid dairy"
                className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddMedicine}
            className="flex items-center gap-2 px-4 py-2 border border-teal-600 text-teal-600 rounded-md hover:bg-teal-50 transition-colors text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add to List
          </button>
        </div>

        {/* Medicines Added List Table */}
        {medicines.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">Medications Added to Prescription</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Dosage</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Frequency</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Duration</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Instructions</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Remove</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {medicines.map((med, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-800">{med.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{med.dosage}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{med.frequency}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{med.duration}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{med.instructions || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <button
                          type="button"
                          onClick={() => handleRemoveMedicine(idx)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-5 h-5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Additional general notes */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 space-y-4">
          <label className="block text-sm font-medium text-slate-700 mb-1">General Notes</label>
          <textarea
            rows="3"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="General advice, follow-up timelines, warnings..."
            className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500"
          />
        </div>

        {/* Save / Cancel Footer Actions */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/prescriptions')}
            className="px-4 py-2 border border-slate-300 rounded text-slate-700 hover:bg-slate-50 font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors font-semibold shadow-sm"
          >
            {submitting ? 'Saving Prescription...' : 'Save Prescription'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PrescriptionForm;
