import { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { 
  Check, 
  Sparkles, 
  AlertCircle, 
  CreditCard, 
  Info, 
  Activity, 
  Users, 
  Calendar 
} from 'lucide-react';
import subscriptionService from './subscriptionService';
import axios from '../../config/axios';

const SubscriptionPage = () => {
  const { user, updatePlan } = useAuth();
  
  // Simulated stats
  const [patientCount, setPatientCount] = useState(0);
  const [aptsCount, setAptsCount] = useState(0);
  const [rxCount, setRxCount] = useState(0);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const fetchStats = async () => {
    try {
      const [patientsRes, appointmentsRes, rxRes] = await Promise.all([
        axios.get('/patients?limit=1'),
        axios.get('/appointments'),
        axios.get('/prescriptions')
      ]);
      setPatientCount(patientsRes.data.count || 0);
      setAptsCount(appointmentsRes.data.count || 0);
      setRxCount(rxRes.data.count || 0);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleUpgrade = async () => {
    setSubmitting(true);
    setMessage('');
    try {
      const res = await subscriptionService.upgradeToPro();
      updatePlan('pro');
      setMessage(res.message);
      fetchStats();
    } catch (err) {
      setMessage('Upgrade failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (window.confirm('Are you sure you want to cancel your Pro subscription? You will be downgraded to the Free Plan.')) {
      setSubmitting(true);
      setMessage('');
      try {
        const res = await subscriptionService.cancelSubscription();
        updatePlan('free');
        setMessage(res.message);
        fetchStats();
      } catch (err) {
        setMessage('Cancellation failed.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const limitVal = 3;
  const isPro = user?.plan === 'pro';

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Subscription & Billing</h1>
        <p className="text-slate-500 text-sm mt-1">Upgrade your plan to unlock unlimited clinic resources and advanced analytics tools.</p>
      </div>

      {message && (
        <div className="p-3 bg-teal-50 text-teal-800 rounded-md border border-teal-100 flex items-center gap-2 text-sm">
          <Info className="w-5 h-5 text-teal-600 shrink-0" />
          <span className="font-medium">{message}</span>
        </div>
      )}

      {/* Plan-Aware Usage Limit Indicators */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Activity className="w-5 h-5 text-teal-600" />
          Subscription Resource Usage Meters
        </h3>
        
        {loading ? (
          <div className="text-slate-400 text-sm">Loading usage meters...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Patients Usage Meter */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600 flex items-center gap-1.5"><Users className="w-4 h-4 text-slate-400" /> Patients</span>
                <span className="font-medium text-slate-500">{patientCount} / {isPro ? 'Unlimited' : limitVal}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${patientCount >= limitVal && !isPro ? 'bg-red-500' : 'bg-teal-600'}`}
                  style={{ width: `${isPro ? (patientCount / 20) * 100 : (patientCount / limitVal) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Appointments Usage Meter */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600 flex items-center gap-1.5"><Calendar className="w-4 h-4 text-slate-400" /> Appointments</span>
                <span className="font-medium text-slate-500">{aptsCount} / {isPro ? 'Unlimited' : limitVal}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${aptsCount >= limitVal && !isPro ? 'bg-red-500' : 'bg-teal-600'}`}
                  style={{ width: `${isPro ? (aptsCount / 20) * 100 : (aptsCount / limitVal) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Prescriptions Usage Meter */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600 flex items-center gap-1.5"><Info className="w-4 h-4 text-slate-400" /> Prescriptions</span>
                <span className="font-medium text-slate-500">{rxCount} / {isPro ? 'Unlimited' : limitVal}</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${rxCount >= limitVal && !isPro ? 'bg-red-500' : 'bg-teal-600'}`}
                  style={{ width: `${isPro ? (rxCount / 20) * 100 : (rxCount / limitVal) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {!isPro && (patientCount >= limitVal || aptsCount >= limitVal || rxCount >= limitVal) && (
          <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-lg flex items-start gap-2.5 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Resource Exhausted warning!</p>
              <p className="mt-0.5">You have reached or exceeded your Free Plan limits for one or more resources. Upgrade to Pro now to create more patients, appointments, or prescriptions!</p>
            </div>
          </div>
        )}
      </div>

      {/* Plan Comparative Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        
        {/* Free Plan */}
        <div className={`bg-white p-8 rounded-2xl shadow-sm border flex flex-col justify-between relative ${!isPro ? 'border-teal-500 ring-2 ring-teal-500/10' : 'border-slate-200'}`}>
          {!isPro && (
            <span className="absolute top-4 right-4 text-xs font-semibold bg-teal-50 text-teal-700 px-3 py-1 rounded-full border border-teal-100">
              Active Plan
            </span>
          )}

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Free Starter</h3>
              <p className="text-slate-500 text-sm mt-1">Perfect for evaluating and exploring basic SaaS integrations.</p>
            </div>

            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-slate-900">$0</span>
              <span className="text-slate-400 text-sm">/ month</span>
            </div>

            <ul className="space-y-3.5 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-500 shrink-0" />
                <span>Limit of up to 3 Patients records</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-500 shrink-0" />
                <span>Limit of up to 3 Appointments</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-500 shrink-0" />
                <span>Limit of up to 3 Prescriptions</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-500 shrink-0" />
                <span>Basic PDF Generation download</span>
              </li>
            </ul>
          </div>

          <div className="mt-8">
            {!isPro ? (
              <button 
                disabled 
                className="w-full py-2.5 bg-slate-100 text-slate-400 rounded-md font-semibold text-sm cursor-not-allowed"
              >
                Current Active Plan
              </button>
            ) : (
              <button 
                onClick={handleCancel}
                disabled={submitting}
                className="w-full py-2.5 border border-red-200 hover:bg-red-50 text-red-600 rounded-md font-semibold text-sm transition-colors"
              >
                Downgrade to Free
              </button>
            )}
          </div>
        </div>

        {/* Pro Plan */}
        <div className={`bg-white p-8 rounded-2xl shadow-sm border flex flex-col justify-between relative ${isPro ? 'border-teal-500 ring-2 ring-teal-500/10' : 'border-slate-200'}`}>
          {isPro && (
            <span className="absolute top-4 right-4 text-xs font-semibold bg-teal-50 text-teal-700 px-3 py-1 rounded-full border border-teal-100">
              Active Plan
            </span>
          )}

          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-900">Pro Enterprise</h3>
              <span className="flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-100">
                <Sparkles className="w-3 h-3 text-amber-600" /> RECOMMENDED
              </span>
            </div>
            
            <p className="text-slate-500 text-sm">Unlock absolute scaling potential with unlimited patients, consultations, and analytics.</p>

            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-slate-900">$49</span>
              <span className="text-slate-400 text-sm">/ month</span>
            </div>

            <ul className="space-y-3.5 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-500 shrink-0" />
                <span className="font-bold text-slate-800">Unlimited Patients profiles</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-500 shrink-0" />
                <span className="font-bold text-slate-800">Unlimited scheduled Appointments</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-500 shrink-0" />
                <span className="font-bold text-slate-800">Unlimited Prescriptions compiling</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-500 shrink-0" />
                <span>Executive Business Analytics panels</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-500 shrink-0" />
                <span>Advanced PDF generation & digital signatures</span>
              </li>
            </ul>
          </div>

          <div className="mt-8">
            {isPro ? (
              <button 
                disabled 
                className="w-full py-2.5 bg-slate-100 text-slate-400 rounded-md font-semibold text-sm cursor-not-allowed"
              >
                Current Active Plan
              </button>
            ) : (
              <button 
                onClick={handleUpgrade}
                disabled={submitting}
                className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-md font-bold text-sm transition-colors shadow-sm"
              >
                {submitting ? 'Upgrading to Pro...' : 'Upgrade to Pro'}
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Payment details warning */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-start gap-2 text-xs text-slate-500">
        <CreditCard className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <p>This page simulates our payment processing gateways. Clicking upgrade will instantly configure your active profile parameters on our sandbox server databases without charging a real payment card.</p>
      </div>
    </div>
  );
};

export default SubscriptionPage;
