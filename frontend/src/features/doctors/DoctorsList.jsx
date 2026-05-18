import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Eye, Mail, Key, Shield, User, Loader2, Sparkles, X, Calendar, UserCheck } from 'lucide-react';
import doctorService from './doctorService';
import { useToast } from '../../context/ToastContext';
import ConfirmModal from '../../components/common/ConfirmModal';

const DoctorsList = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add', 'edit', 'view'
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // Confirm delete states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await doctorService.getDoctors();
      setDoctors(res.data || []);
    } catch (error) {
      console.error('Failed to fetch doctors', error);
      showToast('Failed to load doctors list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const openAddModal = () => {
    setSelectedDoctor(null);
    setModalType('add');
    setName('');
    setEmail('');
    setPassword('');
    setIsModalOpen(true);
  };

  const openEditModal = (doc) => {
    setSelectedDoctor(doc);
    setModalType('edit');
    setName(doc.name);
    setEmail(doc.email);
    setPassword('');
    setIsModalOpen(true);
  };

  const openViewModal = (doc) => {
    setSelectedDoctor(doc);
    setModalType('view');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email) {
      showToast('Name and Email are required.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      if (modalType === 'add') {
        if (!password) {
          showToast('Password is required for new accounts.', 'warning');
          setSubmitting(false);
          return;
        }
        if (password.length < 6) {
          showToast('Password must be at least 6 characters long.', 'warning');
          setSubmitting(false);
          return;
        }

        await doctorService.createDoctor({ name, email, password });
        showToast('Doctor account provisioned successfully!', 'success');
      } else if (modalType === 'edit') {
        const updateData = { name, email };
        if (password) {
          if (password.length < 6) {
            showToast('Password must be at least 6 characters long.', 'warning');
            setSubmitting(false);
            return;
          }
          updateData.password = password;
        }

        await doctorService.updateDoctor(selectedDoctor._id, updateData);
        showToast('Doctor account updated successfully!', 'success');
      }

      setIsModalOpen(false);
      fetchDoctors();
    } catch (error) {
      console.error('Failed to save doctor details', error);
      const errMsg = error.response?.data?.message || 'Failed to save doctor account details.';
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id, doctorName) => {
    setDoctorToDelete({ id, name: doctorName });
    setIsConfirmOpen(true);
  };

  const executeDelete = async () => {
    if (!doctorToDelete) return;
    setDeleting(true);
    try {
      await doctorService.deleteDoctor(doctorToDelete.id);
      showToast(`Dr. ${doctorToDelete.name} has been deleted successfully.`, 'success');
      setIsConfirmOpen(false);
      setDoctorToDelete(null);
      fetchDoctors();
    } catch (error) {
      console.error('Failed to delete doctor', error);
      showToast('Failed to delete doctor account.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Shield className="w-7 h-7 text-teal-600" />
            Medical Practitioner Administration
          </h1>
          <p className="text-slate-500 text-sm mt-1">Add, edit, view, and revoke secure portal accounts for clinic doctors.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-lg hover:from-teal-700 hover:to-emerald-700 transition-all shadow-md font-semibold text-sm hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Provision Doctor Account
        </button>
      </div>

      {/* Doctor Grid list */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-teal-600" />
            <p className="text-sm font-medium">Retrieving staff directories...</p>
          </div>
        ) : doctors.length === 0 ? (
          <div className="py-20 text-center space-y-4 max-w-sm mx-auto">
            <div className="h-16 w-16 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-800 text-lg">No doctors configured</h3>
              <p className="text-slate-500 text-sm">Create clinical credentials to allow doctors to sign in, write prescriptions, and delete patients.</p>
            </div>
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-teal-700 rounded-md hover:bg-slate-200 transition-colors font-semibold text-xs"
            >
              Configure First Account
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Practitioner Details</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Access Email</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Account Role</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Action Controls</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {doctors.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-teal-500/10 to-emerald-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 font-extrabold shadow-sm">
                          {doc.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-bold text-slate-800">Dr. {doc.name}</div>
                          <div className="text-[11px] text-slate-400 font-medium">Configured: {new Date(doc.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-sm text-slate-600 font-medium">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {doc.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 text-[10px] font-extrabold uppercase rounded-full bg-teal-50 text-teal-700 tracking-wider border border-teal-200/50">
                        {doc.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button
                        onClick={() => openViewModal(doc)}
                        className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition-all"
                        title="View Profile Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(doc)}
                        className="text-teal-500 hover:text-teal-700 hover:bg-teal-50 p-2 rounded-lg transition-all"
                        title="Edit Doctor Details"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(doc._id, doc.name)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-all"
                        title="Revoke Credentials"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal - Multi-mode (Add, Edit, View) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all duration-300">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden transform scale-100 transition-all">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold">
                  {modalType === 'view' ? 'Doctor Profile Card' : modalType === 'edit' ? 'Edit Doctor Account' : 'Provision Doctor Account'}
                </h3>
                <p className="text-teal-100 text-xs mt-0.5">
                  {modalType === 'view' ? 'Detailed overview of system practitioner registration.' : 'Configure credentials to grant secure clinical dashboard access.'}
                </p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Read-Only View */}
            {modalType === 'view' && selectedDoctor && (
              <div className="p-6 space-y-6">
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-teal-500 to-emerald-500 border-4 border-teal-50 flex items-center justify-center text-white text-3xl font-extrabold shadow-md">
                    {selectedDoctor.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-lg font-extrabold text-slate-800">Dr. {selectedDoctor.name}</h4>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 mt-1 text-xs font-bold uppercase rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                      <UserCheck className="w-3.5 h-3.5" />
                      Licensed {selectedDoctor.role}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400 font-medium">Access Email</span>
                    <span className="text-slate-700 font-bold flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {selectedDoctor.email}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400 font-medium">Unique Identifier</span>
                    <span className="text-slate-500 font-mono text-xs">{selectedDoctor._id}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400 font-medium">Account Configured</span>
                    <span className="text-slate-700 font-bold flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(selectedDoctor.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-lg text-sm hover:bg-slate-200 transition-all font-semibold w-full"
                  >
                    Close Profile Card
                  </button>
                </div>
              </div>
            )}

            {/* Modal Body / Editable Form (Add & Edit) */}
            {modalType !== 'view' && (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Access Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="doctor@clinicsaas.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {modalType === 'edit' ? 'Update Password (Optional)' : 'Temporary Password'}
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      minLength={6}
                      placeholder={modalType === 'edit' ? '••••••••' : 'Password must be 6+ chars'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    {modalType === 'edit' ? 'Leave empty to retain the current password.' : 'Must be at least 6 characters long.'}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition-all font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center justify-center gap-2 px-5 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 text-white rounded-lg hover:from-teal-700 hover:to-emerald-700 transition-all font-semibold text-sm shadow-md disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      modalType === 'edit' ? 'Save Changes' : 'Provision Account'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Confirm Revoke Credentials Modal */}
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => { setIsConfirmOpen(false); setDoctorToDelete(null); }}
        onConfirm={executeDelete}
        isLoading={deleting}
        title="Revoke Practitioner Access"
        message={`Are you sure you want to permanently revoke credentials for Dr. ${doctorToDelete?.name}? They will lose all portal access immediately.`}
        confirmText="Revoke Access"
        cancelText="Keep Account"
        type="danger"
      />
    </div>
  );
};

export default DoctorsList;
