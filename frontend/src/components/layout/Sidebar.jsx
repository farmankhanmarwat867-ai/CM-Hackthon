import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { navigationConfig } from '../../config/navigation';
import { X, ActivitySquare } from 'lucide-react';

const Sidebar = ({ mobileMenuOpen, setMobileMenuOpen }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Filter navigation items based on user's role
  const allowedNavigation = navigationConfig.filter(item => 
    item.roles.includes(user?.role)
  );

  const sidebarClasses = `
    fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 transition-transform duration-300 ease-in-out
    lg:translate-x-0 lg:static lg:inset-auto
    ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
  `;

  return (
    <>
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/80 z-40 lg:hidden transition-opacity" 
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside className={sidebarClasses}>
        <div className="flex h-16 shrink-0 items-center px-6 border-b border-slate-800 justify-between">
          <div className="flex items-center gap-2 text-teal-400">
            <ActivitySquare className="w-8 h-8" />
            <span className="text-xl font-bold tracking-tight text-white">ClinicSaaS</span>
          </div>
          <button 
            type="button" 
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col p-4 overflow-y-auto">
          <ul className="space-y-1">
            {allowedNavigation.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <NavLink
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) => `
                      group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold
                      ${isActive 
                        ? 'bg-teal-500/10 text-teal-400' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }
                    `}
                  >
                    {({ isActive }) => (
                      <>
                        <Icon className={`h-6 w-6 shrink-0 ${isActive ? 'text-teal-400' : 'text-slate-500 group-hover:text-white'}`} />
                        {item.name}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
        
        {/* Upgrade Prompt Banner */}
        {user?.plan === 'free' && (
          <div className="mx-4 my-3 p-3 bg-gradient-to-br from-teal-500/10 to-teal-500/5 rounded-lg border border-teal-500/20 text-center space-y-2 shrink-0">
            <p className="text-[11px] font-medium text-slate-400">
              Upgrade to <span className="text-teal-400 font-bold">Pro Plan</span> for unlimited patients and prescriptions.
            </p>
            <button 
              onClick={() => { navigate('/subscriptions'); setMobileMenuOpen(false); }}
              className="w-full py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded text-[10px] font-bold transition-colors shadow-sm"
            >
              Upgrade Now
            </button>
          </div>
        )}
        
        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 text-teal-400 font-bold uppercase">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-white truncate max-w-[130px]">{user?.name}</span>
              <span className="text-xs text-slate-500 capitalize">{user?.role}</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
