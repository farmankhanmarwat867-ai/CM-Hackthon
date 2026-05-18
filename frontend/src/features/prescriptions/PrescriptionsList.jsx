import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Download, Plus, Trash2, Calendar, User, Eye, Search } from 'lucide-react';
import prescriptionService from './prescriptionService';
import { useAuth } from '../auth/AuthContext';

const PrescriptionsList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const res = await prescriptionService.getPrescriptions();
      setPrescriptions(res.data);
    } catch (error) {
      console.error('Failed to fetch prescriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handleDownload = async (id) => {
    try {
      await prescriptionService.downloadPrescriptionPDF(id);
    } catch (error) {
      alert('Failed to download PDF');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this prescription?')) {
      try {
        await prescriptionService.deletePrescription(id);
        fetchPrescriptions();
      } catch (error) {
        alert('Failed to delete prescription');
      }
    }
  };

  // Filter prescriptions based on patient name or diagnosis
  const filteredPrescriptions = prescriptions.filter((rx) => {
    const patientName = `${rx.patient?.firstName || ''} ${rx.patient?.lastName || ''}`.toLowerCase();
    const diagnosis = (rx.diagnosis || '').toLowerCase();
    const docName = (rx.doctor?.name || '').toLowerCase();
    const query = searchQuery.toLowerCase();

    return patientName.includes(query) || diagnosis.includes(query) || docName.includes(query);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Prescriptions</h1>
          <p className="text-slate-500 text-sm mt-1">View and manage patient prescriptions and medication history.</p>
        </div>
        
        {/* Only doctors and admins can write prescriptions */}
        {(user?.role === 'doctor' || user?.role === 'admin') && (
          <button
            onClick={() => navigate('/prescriptions/new')}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors shadow-sm font-semibold"
          >
            <Plus className="w-5 h-5" />
            New Prescription
          </button>
        )}
      </div>

      {/* Search Filter */}
      {user?.role !== 'patient' && (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient name, doctor, or diagnosis..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        </div>
      )}

      {/* Content Grid */}
      {loading ? (
        <div className="bg-white p-8 text-center rounded-lg shadow-sm border border-slate-200 text-slate-500">
          Loading prescriptions...
        </div>
      ) : filteredPrescriptions.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-lg shadow-sm border border-slate-200 flex flex-col items-center justify-center text-slate-500">
          <FileText className="w-12 h-12 text-slate-300 mb-3" />
          <p className="text-lg font-medium text-slate-600">No prescriptions found</p>
          <p className="text-sm mt-1">There are no prescription records matching your query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPrescriptions.map((rx) => (
            <div key={rx._id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
              {/* Header */}
              <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold bg-teal-50 text-teal-700 px-2.5 py-0.5 rounded-full border border-teal-100">
                      Rx
                    </span>
                    <h3 className="font-bold text-slate-800 text-lg mt-2 truncate">
                      {rx.patient ? `${rx.patient.firstName} ${rx.patient.lastName}` : 'Unknown Patient'}
                    </h3>
                  </div>
                  <div className="text-xs text-slate-400 font-medium shrink-0 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(rx.date).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Diagnosis</h4>
                  <p className="text-sm text-slate-700 font-medium mt-1 truncate">{rx.diagnosis}</p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Medicines ({rx.medicines?.length || 0})</h4>
                  <ul className="text-xs text-slate-500 space-y-1 mt-1.5">
                    {rx.medicines?.slice(0, 3).map((med, idx) => (
                      <li key={med._id || idx} className="truncate list-disc list-inside">
                        <strong className="text-slate-600">{med.name}</strong> - {med.dosage} ({med.frequency})
                      </li>
                    ))}
                    {rx.medicines?.length > 3 && (
                      <li className="text-teal-600 font-semibold pl-4">
                        + {rx.medicines.length - 3} more medications
                      </li>
                    )}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-1 truncate">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Prescribed by: Dr. {rx.doctor?.name || 'Unknown'}</span>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/20 flex gap-2 justify-end">
                <button
                  onClick={() => handleDownload(rx._id)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:bg-teal-50 border border-teal-200/50 hover:border-teal-200 px-3 py-1.5 rounded transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  PDF
                </button>
                
                {(user?.role === 'doctor' || user?.role === 'admin') && (
                  <button
                    onClick={() => handleDelete(rx._id)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200/50 hover:border-red-200 px-3 py-1.5 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PrescriptionsList;
