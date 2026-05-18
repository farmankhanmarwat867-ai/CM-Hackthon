import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, Phone, Mail, Calendar, Activity, MapPin, Plus, UserCircle } from 'lucide-react';
import patientService from './patientService';
import { useAuth } from '../auth/AuthContext';

const PatientProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Medical history form state
  const [showHistoryForm, setShowHistoryForm] = useState(false);
  const [historyForm, setHistoryForm] = useState({ title: '', description: '' });

  const fetchPatient = async () => {
    try {
      const res = await patientService.getPatient(id);
      setPatient(res.data);
    } catch (err) {
      setError('Failed to load patient details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const handleHistorySubmit = async (e) => {
    e.preventDefault();
    try {
      await patientService.addMedicalHistory(id, historyForm);
      setHistoryForm({ title: '', description: '' });
      setShowHistoryForm(false);
      fetchPatient(); // Reload timeline
    } catch (err) {
      alert('Failed to add medical history');
    }
  };

  if (loading) return <div>Loading patient profile...</div>;
  if (error || !patient) return <div className="text-red-500">{error || 'Patient not found'}</div>;

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">Patient Profile</h1>
        <Link to={`/patients/${id}/edit`} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 transition-colors">
          Edit Profile
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Info Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 text-center border-b border-slate-100">
              <div className="w-24 h-24 mx-auto rounded-full bg-teal-100 flex items-center justify-center text-teal-600 text-3xl font-bold mb-4">
                {patient.firstName[0]}{patient.lastName[0]}
              </div>
              <h2 className="text-xl font-bold text-slate-900">{patient.firstName} {patient.lastName}</h2>
              <p className="text-slate-500 mt-1">{patient.gender} • {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} years old</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center text-slate-600">
                <Phone className="w-5 h-5 mr-3 text-slate-400" />
                <span>{patient.phone}</span>
              </div>
              <div className="flex items-center text-slate-600">
                <Mail className="w-5 h-5 mr-3 text-slate-400" />
                <span>{patient.email || 'N/A'}</span>
              </div>
              <div className="flex items-center text-slate-600">
                <Calendar className="w-5 h-5 mr-3 text-slate-400" />
                <span>DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center text-slate-600">
                <Activity className="w-5 h-5 mr-3 text-slate-400" />
                <span>Blood: <strong className="text-red-500">{patient.bloodGroup}</strong></span>
              </div>
              <div className="flex items-start text-slate-600">
                <MapPin className="w-5 h-5 mr-3 text-slate-400 mt-0.5" />
                <span>
                  {patient.address?.street || 'No street provided'}<br/>
                  {patient.address?.city ? `${patient.address.city}, ${patient.address.state} ${patient.address.zipCode}` : ''}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Medical History Timeline */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">Medical History Timeline</h3>
              {(user?.role === 'admin' || user?.role === 'doctor') && (
                <button
                  onClick={() => setShowHistoryForm(!showHistoryForm)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-teal-50 text-teal-700 rounded-md hover:bg-teal-100 text-sm font-medium transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Note
                </button>
              )}
            </div>

            {/* History Form */}
            {showHistoryForm && (
              <div className="p-6 bg-slate-50 border-b border-slate-200">
                <form onSubmit={handleHistorySubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Title/Diagnosis</label>
                    <input required type="text" value={historyForm.title} onChange={(e) => setHistoryForm({...historyForm, title: e.target.value})} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500" placeholder="E.g., Annual Checkup, Flu Symptoms" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description/Notes</label>
                    <textarea required value={historyForm.description} onChange={(e) => setHistoryForm({...historyForm, description: e.target.value})} className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500 h-24" placeholder="Detailed notes..." />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setShowHistoryForm(false)} className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 rounded">Cancel</button>
                    <button type="submit" className="px-3 py-1.5 bg-teal-600 text-white rounded hover:bg-teal-700">Save Note</button>
                  </div>
                </form>
              </div>
            )}

            {/* Timeline */}
            <div className="p-6">
              {patient.medicalHistory?.length === 0 ? (
                <p className="text-slate-500 text-center py-4">No medical history recorded yet.</p>
              ) : (
                <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                  {patient.medicalHistory.map((item, index) => (
                    <div key={item._id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      {/* Timeline Dot */}
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-teal-100 text-teal-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10">
                        <UserCircle className="w-5 h-5" />
                      </div>
                      
                      {/* Content Card */}
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-lg border border-slate-200 bg-white shadow-sm">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-bold text-slate-900">{item.title}</h4>
                          <span className="text-xs text-slate-500 shrink-0 ml-2">{new Date(item.date).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-600 text-sm whitespace-pre-wrap">{item.description}</p>
                        {item.recordedBy && (
                          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            Recorded by: Dr. {item.recordedBy.name}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
