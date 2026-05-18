import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Calendar, Clock, User, UserCircle, Search, Filter } from 'lucide-react';
import appointmentService from './appointmentService';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
  completed: 'bg-teal-100 text-teal-800 border-teal-200',
  cancelled: 'bg-red-100 text-red-800 border-red-200'
};

const AppointmentsList = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
  const [filterStatus, setFilterStatus] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const data = await appointmentService.getAppointments({ date: filterDate, status: filterStatus });
      setAppointments(data.data);
    } catch (error) {
      console.error('Failed to fetch appointments', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [filterDate, filterStatus]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await appointmentService.updateAppointment(id, { status: newStatus });
      fetchAppointments();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
          <p className="text-slate-500 text-sm mt-1">Manage and view doctor schedules.</p>
        </div>
        <button
          onClick={() => navigate('/appointments/new')}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          New Appointment
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4 items-end">
        <div className="w-full sm:w-auto flex-1 max-w-xs">
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" /> Date
          </label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500"
          />
        </div>
        <div className="w-full sm:w-auto flex-1 max-w-xs">
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" /> Status
          </label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded focus:ring-teal-500 focus:border-teal-500 bg-white"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <button 
          onClick={() => { setFilterDate(''); setFilterStatus(''); }}
          className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded border border-transparent"
        >
          Clear Filters
        </button>
      </div>

      {/* Agenda/Calendar List UI */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h2 className="font-semibold text-slate-800">
            {filterDate ? new Date(filterDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'All Upcoming Appointments'}
          </h2>
          <span className="text-xs font-medium bg-slate-200 text-slate-700 px-2 py-1 rounded-full">{appointments.length} appointments</span>
        </div>
        
        <div className="divide-y divide-slate-100">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading schedule...</div>
          ) : appointments.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center text-slate-500">
              <Calendar className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-lg font-medium text-slate-600">No appointments found</p>
              <p className="text-sm mt-1">Try changing the filter date or status.</p>
            </div>
          ) : (
            appointments.map((apt) => (
              <div key={apt._id} className="p-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row gap-4 sm:items-center">
                
                {/* Time block */}
                <div className="flex-shrink-0 w-32 flex flex-col">
                  <div className="flex items-center gap-1.5 text-slate-900 font-bold text-lg">
                    <Clock className="w-5 h-5 text-teal-500" />
                    {apt.time}
                  </div>
                  {!filterDate && (
                    <div className="text-xs text-slate-500 ml-6 mt-0.5">
                      {new Date(apt.date).toLocaleDateString()}
                    </div>
                  )}
                </div>

                {/* Details block */}
                <div className="flex-1 min-w-0 flex flex-col gap-1 border-l-2 border-slate-200 pl-4 sm:pl-6">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${STATUS_COLORS[apt.status] || 'bg-slate-100 text-slate-800'}`}>
                      {apt.status.toUpperCase()}
                    </span>
                    <span className="text-sm font-medium text-slate-500 truncate">{apt.reason}</span>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:gap-6 gap-2">
                    <div className="flex items-center gap-2 text-slate-700">
                      <User className="w-4 h-4 text-slate-400" />
                      <span className="font-medium">{apt.patient?.firstName} {apt.patient?.lastName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 text-sm">
                      <UserCircle className="w-4 h-4 text-slate-400" />
                      Dr. {apt.doctor?.name}
                    </div>
                  </div>
                </div>

                {/* Actions block */}
                <div className="flex-shrink-0 flex sm:flex-col gap-2 mt-3 sm:mt-0 items-end justify-center">
                  <select
                    value={apt.status}
                    onChange={(e) => handleStatusChange(apt._id, e.target.value)}
                    className="text-sm border-slate-300 rounded p-1.5 focus:ring-teal-500 focus:border-teal-500 bg-white shadow-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirm</option>
                    <option value="completed">Complete</option>
                    <option value="cancelled">Cancel</option>
                  </select>
                  <button onClick={() => navigate(`/appointments/${apt._id}/edit`)} className="text-sm text-blue-600 hover:text-blue-800 font-medium px-2 py-1">
                    Edit Details
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AppointmentsList;
