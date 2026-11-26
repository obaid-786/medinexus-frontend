import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  FlaskConical,
  Headphones,
  ShieldCheck,
  Stethoscope,
  User,
} from 'lucide-react';

const NAV = [
  { to: '/patient', label: 'Patient', icon: User },
  { to: '/doctor', label: 'Doctor', icon: Stethoscope },
  { to: '/lab', label: 'Lab Worker', icon: FlaskConical },
  { to: '/employee', label: 'Employee', icon: Headphones },
  { to: '/admin', label: 'Admin', icon: ShieldCheck },
];

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-brand-600 text-white grid place-items-center">
              <Activity size={20} />
            </div>
            <div className="leading-tight">
              <p className="font-bold text-slate-900">MediCare AI</p>
              <p className="text-[10px] uppercase tracking-widest text-brand-600">v3 Enterprise</p>
            </div>
          </div>

          <nav className="flex-1 flex items-center gap-1 overflow-x-auto">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-2 whitespace-nowrap transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                  }`
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </nav>

          <span className="hidden md:inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full font-semibold">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Demo mode · no auth
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="text-center text-xs text-slate-400 py-6">
        MediCare AI v3 · demonstration build · not for clinical use
      </footer>
    </div>
  );
}