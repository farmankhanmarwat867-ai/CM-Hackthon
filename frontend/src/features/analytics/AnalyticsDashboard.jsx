import { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  UserCheck, 
  TrendingUp, 
  Activity 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import analyticsService from './analyticsService';

const COLORS = ['#0d9488', '#06b6d4', '#3b82f6', '#f59e0b', '#ef4444'];

const AnalyticsDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await analyticsService.getAdminAnalytics();
        setData(res.data);
      } catch (error) {
        console.error('Failed to load admin analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return <div className="text-center p-8">Loading business analytics...</div>;
  }

  if (!data) {
    return <div className="text-red-500 p-4">Failed to load analytics data.</div>;
  }

  const { kpis, appointmentsTrend, commonDiagnoses } = data;

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Clinic Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">Real-time overview of clinic operations, diagnosis insights, and simulated revenue trends.</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Patients */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="h-12 w-12 bg-teal-50 rounded-lg flex items-center justify-center text-teal-600 shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Patients</span>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{kpis.totalPatients}</h3>
          </div>
        </div>

        {/* Total Doctors */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="h-12 w-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Doctors</span>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{kpis.totalDoctors}</h3>
          </div>
        </div>

        {/* Total Appointments */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="h-12 w-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Appointments</span>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{kpis.totalAppointments}</h3>
          </div>
        </div>

        {/* Simulated Revenue */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="h-12 w-12 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600 shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Simulated Revenue</span>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">${kpis.simulatedRevenue}</h3>
          </div>
        </div>
      </div>

      {/* Chart Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left/Middle: Monthly Trend */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-teal-600" />
                Monthly Schedule & Revenue Trend
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Simulated metrics comparing consultation traffic against projected billing.</p>
            </div>
          </div>

          <div className="h-80 w-full">
            {appointmentsTrend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                No monthly scheduler history recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={appointmentsTrend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                  <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} />
                  <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                    labelStyle={{ fontWeight: 'bold', color: '#0f172a' }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Line yAxisId="left" type="monotone" dataKey="appointments" stroke="#0d9488" strokeWidth={3} name="Appointments" activeDot={{ r: 8 }} />
                  <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} name="Simulated Revenue ($)" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right Column: Diagnoses Pie breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Activity className="w-5 h-5 text-teal-600" />
              Common Diagnoses
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Top symptoms recorded in generated prescriptions.</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {commonDiagnoses.length === 0 ? (
              <div className="text-slate-400 text-sm">No prescriptions written yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={commonDiagnoses}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {commonDiagnoses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Diagnosis Legend */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            {commonDiagnoses.map((diag, index) => (
              <div key={diag.name} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2 truncate">
                  <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  <span className="text-slate-600 truncate max-w-[150px] font-medium">{diag.name}</span>
                </div>
                <span className="text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded">{diag.value} cases</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
