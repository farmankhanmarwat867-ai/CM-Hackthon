import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { 
  Users, 
  Calendar, 
  FileText, 
  Clock, 
  Plus, 
  TrendingUp, 
  ClipboardList, 
  ArrowRight,
  UserCircle2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import analyticsService from '../analytics/analyticsService';
import appointmentService from '../appointments/appointmentService';

const STATUS_COLORS = ['#3b82f6', '#0d9488', '#f59e0b', '#ef4444'];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Doctor Dash State
  const [docData, setDocData] = useState(null);
  const [docLoading, setDocLoading] = useState(user?.role === 'doctor');
  
  // Quick Appointments Preview List
  const [todayApts, setTodayApts] = useState([]);

  useEffect(() => {
    if (user?.role === 'doctor') {
      const fetchDoctorData = async () => {
        try {
          const [analyticsRes, appointmentsRes] = await Promise.all([
            analyticsService.getDoctorAnalytics(),
            appointmentService.getAppointments({ date: new Date().toISOString().split('T')[0] })
          ]);
          setDocData(analyticsRes.data);
          setTodayApts(appointmentsRes.data);
        } catch (error) {
          console.error('Failed to load doctor analytics:', error);
        } finally {
          setDocLoading(false);
        }
      };
      fetchDoctorData();
    }
  }, [user]);

  // Render Doctor Analytics
  if (user?.role === 'doctor') {
    if (docLoading) return <div className="text-center p-8">Loading your dashboard...</div>;
    if (!docData) return <div className="text-red-500">Failed to load doctor analytics.</div>;

    const { kpis, dailyAppointments, statusStats } = docData;

    return (
      <div className="space-y-8">
        {/* Welcome */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome, Dr. {user.name}</h1>
            <p className="text-slate-500 text-sm mt-1">Here is a quick look at your patient counts, schedules, and active prescriptions.</p>
          </div>
          <button
            onClick={() => navigate('/appointments/new')}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors shadow-sm font-semibold text-sm"
          >
            <Plus className="w-4 h-4" /> Book Appointment
          </button>
        </div>

        {/* Doctor KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="h-12 w-12 bg-teal-50 rounded-lg flex items-center justify-center text-teal-600 shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Prescriptions Written</span>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{kpis.totalPrescriptions}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="h-12 w-12 bg-yellow-50 rounded-lg flex items-center justify-center text-yellow-600 shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Schedules</span>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{kpis.pendingAppointmentsCount}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="h-12 w-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed consults</span>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{kpis.completedAppointmentsCount}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="h-12 w-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Appointments</span>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">{kpis.totalDoctorAppointments}</h3>
            </div>
          </div>
        </div>

        {/* Charts & Today list */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Appts Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              <TrendingUp className="w-5 h-5 text-teal-600" />
              Weekly Consultation Load (Daily Trend)
            </h3>
            
            <div className="h-64 w-full">
              {dailyAppointments.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">No appointment history for the past 7 days.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyAppointments} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                    <Bar dataKey="appointments" fill="#0d9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Status Stats Breakdown */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              <ClipboardList className="w-5 h-5 text-teal-600" />
              Schedule Status stats
            </h3>
            
            <div className="h-44 w-full flex items-center justify-center">
              {statusStats.length === 0 ? (
                <div className="text-slate-400 text-sm">No status logs recorded.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusStats}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {statusStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              {statusStats.map((st, index) => (
                <div key={st.name} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[index % STATUS_COLORS.length] }}></span>
                    <span className="text-slate-600 font-medium">{st.name}</span>
                  </div>
                  <span className="text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded">{st.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Today's appointments preview */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Clock className="w-5 h-5 text-teal-600" />
              Today's Appointment Schedule
            </h3>
            <button
              onClick={() => navigate('/appointments')}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              View Calendar <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          
          <div className="divide-y divide-slate-100">
            {todayApts.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No appointments booked for today.
              </div>
            ) : (
              todayApts.slice(0, 5).map((apt) => (
                <div key={apt._id} className="p-4 flex justify-between items-center hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 bg-teal-50 text-teal-600 flex items-center justify-center rounded-full font-bold">
                      {apt.patient?.firstName?.charAt(0)}{apt.patient?.lastName?.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{apt.patient?.firstName} {apt.patient?.lastName}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Reason: {apt.reason} • Phone: {apt.patient?.phone}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-900">{apt.time}</span>
                    <div className="text-xs text-slate-400 mt-0.5 font-medium capitalize">{apt.status}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // Admin Welcome
  if (user?.role === 'admin') {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-2xl mx-auto text-center space-y-6">
        <UserCircle2 className="w-16 h-16 text-teal-600 mx-auto" />
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-900">System Administration Terminal</h1>
          <p className="text-slate-500 text-sm">Welcome, Admin {user.name}. You have complete control over clinic resources, configuration settings, billing models, and analytics summaries.</p>
        </div>
        <div className="pt-4 flex justify-center gap-4">
          <button
            onClick={() => navigate('/analytics')}
            className="px-5 py-2.5 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors font-semibold text-sm shadow-sm"
          >
            System Analytics
          </button>
          <button
            onClick={() => navigate('/patients')}
            className="px-5 py-2.5 border border-slate-300 rounded-md hover:bg-slate-50 text-slate-700 transition-colors font-semibold text-sm"
          >
            Manage Patients
          </button>
        </div>
      </div>
    );
  }

  // Receptionist Welcome
  if (user?.role === 'receptionist') {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-2xl mx-auto text-center space-y-6">
        <Calendar className="w-16 h-16 text-teal-600 mx-auto" />
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-900">Reception Dashboard</h1>
          <p className="text-slate-500 text-sm">Welcome, {user.name}. Manage schedule lines, book consults, register newcomers, and maintain clinic flow efficiency.</p>
        </div>
        <div className="pt-4 flex justify-center gap-4">
          <button
            onClick={() => navigate('/appointments/new')}
            className="px-5 py-2.5 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors font-semibold text-sm shadow-sm"
          >
            Book Appointment
          </button>
          <button
            onClick={() => navigate('/patients/new')}
            className="px-5 py-2.5 border border-slate-300 rounded-md hover:bg-slate-50 text-slate-700 transition-colors font-semibold text-sm"
          >
            Add Patient
          </button>
        </div>
      </div>
    );
  }

  // Default patient or Fallback welcome
  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-2xl mx-auto text-center space-y-6">
      <UserCircle2 className="w-16 h-16 text-teal-600 mx-auto" />
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">Patient Health Portal</h1>
        <p className="text-slate-500 text-sm">Welcome to your smart health interface, {user?.name}. You can review prescriptions, look up scheduling timestamps, and check billing history.</p>
      </div>
      <div className="pt-4 flex justify-center gap-4">
        <button
          onClick={() => navigate('/appointments')}
          className="px-5 py-2.5 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors font-semibold text-sm shadow-sm"
        >
          My Appointments
        </button>
        <button
          onClick={() => navigate('/prescriptions')}
          className="px-5 py-2.5 border border-slate-300 rounded-md hover:bg-slate-50 text-slate-700 transition-colors font-semibold text-sm"
        >
          My Prescriptions
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
