
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '🏠' },
  { path: '/team', label: 'Spelers', icon: '👥' },
  { path: '/matches', label: 'Wedstrijden', icon: '⚽' },
  { path: '/trainings', label: 'Trainingen', icon: '🏃' },
  { path: '/stats', label: 'Statistieken', icon: '📊' },
  { path: '/settings', label: 'Team Trainer/Coach', icon: '👤' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Nav */}
      <nav className="md:hidden flex overflow-x-auto bg-white border-b sticky top-0 z-50 p-2 gap-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              location.pathname.startsWith(item.path) && (item.path !== '/' || location.pathname === '/')
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span className="mr-1">{item.icon}</span> {item.label}
          </Link>
        ))}
      </nav>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white sticky h-screen top-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold tracking-tight text-blue-400">TrainerData Pro</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname.startsWith(item.path) && (item.path !== '/' || location.pathname === '/')
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 bg-slate-50 overflow-auto">
        {children}
      </main>
    </div>
  );
};
