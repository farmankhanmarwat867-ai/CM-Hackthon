import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LayoutWrapper from './components/layout/LayoutWrapper';
import { AuthProvider } from './features/auth/AuthContext';
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

import ErrorBoundary from './components/common/ErrorBoundary';
import { ToastProvider } from './context/ToastContext';
import Loading from './components/common/Loading';

// Lazy load modular feature components
const PatientsList = lazy(() => import('./features/patients/PatientsList'));
const PatientForm = lazy(() => import('./features/patients/PatientForm'));
const PatientProfile = lazy(() => import('./features/patients/PatientProfile'));
const AppointmentsList = lazy(() => import('./features/appointments/AppointmentsList'));
const AppointmentForm = lazy(() => import('./features/appointments/AppointmentForm'));
const PrescriptionsList = lazy(() => import('./features/prescriptions/PrescriptionsList'));
const PrescriptionForm = lazy(() => import('./features/prescriptions/PrescriptionForm'));
const Dashboard = lazy(() => import('./features/dashboard/Dashboard'));
const AnalyticsDashboard = lazy(() => import('./features/analytics/AnalyticsDashboard'));
const SubscriptionPage = lazy(() => import('./features/subscriptions/SubscriptionPage'));
const DoctorsList = lazy(() => import('./features/doctors/DoctorsList'));

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <Suspense fallback={<Loading message="Accessing clinical network..." />}>
              <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes wrapped in Layout */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<LayoutWrapper />}>
              <Route index element={<Dashboard />} />
              
              {/* Doctor Management Routes - Admin Only */}
              <Route element={<RoleRoute allowedRoles={['admin']} />}>
                <Route path="doctors" element={<DoctorsList />} />
              </Route>
              
              {/* Patient Routes - Role Protected */}
              <Route element={<RoleRoute allowedRoles={['admin', 'doctor', 'receptionist']} />}>
                <Route path="patients" element={<PatientsList />} />
                <Route path="patients/new" element={<PatientForm />} />
                <Route path="patients/:id/edit" element={<PatientForm />} />
              </Route>
              <Route path="patients/:id" element={<PatientProfile />} />
              
              {/* Appointment Routes */}
              <Route path="appointments" element={<AppointmentsList />} />
              <Route path="appointments/new" element={<AppointmentForm />} />
              <Route path="appointments/:id/edit" element={<AppointmentForm />} />

              {/* Prescription Routes */}
              <Route element={<RoleRoute allowedRoles={['admin', 'doctor', 'patient']} />}>
                <Route path="prescriptions" element={<PrescriptionsList />} />
              </Route>
              <Route element={<RoleRoute allowedRoles={['admin', 'doctor']} />}>
                <Route path="prescriptions/new" element={<PrescriptionForm />} />
              </Route>
              <Route element={<RoleRoute allowedRoles={['admin']} />}>
                <Route path="analytics" element={<AnalyticsDashboard />} />
              </Route>
              <Route path="subscriptions" element={<SubscriptionPage />} />
            </Route>
          </Route>
            </Routes>
          </Suspense>
        </Router>
      </ToastProvider>
    </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
