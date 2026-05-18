import { LayoutDashboard, Users, Calendar, FileText, Activity, CreditCard, Stethoscope } from 'lucide-react';

export const navigationConfig = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['admin', 'doctor', 'receptionist', 'patient'] },
  { name: 'Doctors', path: '/doctors', icon: Stethoscope, roles: ['admin'] },
  { name: 'Patients', path: '/patients', icon: Users, roles: ['admin', 'doctor', 'receptionist'] },
  { name: 'Appointments', path: '/appointments', icon: Calendar, roles: ['admin', 'doctor', 'receptionist', 'patient'] },
  { name: 'Prescriptions', path: '/prescriptions', icon: FileText, roles: ['admin', 'doctor', 'patient'] },
  { name: 'Analytics', path: '/analytics', icon: Activity, roles: ['admin'] },
  { name: 'Billing', path: '/subscriptions', icon: CreditCard, roles: ['admin', 'patient'] }
];
