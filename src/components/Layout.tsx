import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Receipt, Target, Settings, LogOut } from 'lucide-react';
import { logout } from '../lib/firebase';
import { cn } from '../lib/utils';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  const navItems = [
    { name: 'Tableau de bord', path: '/', icon: LayoutDashboard },
    { name: 'Dépenses', path: '/expenses', icon: Receipt },
    { name: 'Projets', path: '/projects', icon: Target },
    { name: 'Paramètres', path: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col md:flex-row pb-20 md:pb-0">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-100 flex-col p-6 sticky top-0 h-screen">
        <div className="mb-12">
          <h1 className="text-xl font-medium tracking-tight text-gray-900">EcoTrack</h1>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all",
                location.pathname === item.path
                  ? "bg-blue-50 text-blue-600 shadow-sm shadow-blue-100"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon size={18} />
              {item.name}
            </Link>
          ))}
        </nav>

        <button
          onClick={logout}
          className="mt-auto flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all active:scale-[0.98]"
        >
          <LogOut size={18} />
          Déconnexion
        </button>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden bg-white border-b border-gray-100 p-4 sticky top-0 z-50 flex items-center justify-between">
        <h1 className="text-lg font-medium text-gray-900">EcoTrack</h1>
        <button
          onClick={logout}
          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
          title="Déconnexion"
        >
          <LogOut size={20} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-10 max-w-7xl mx-auto w-full overflow-x-hidden">
        {children}
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center z-50">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 transition-all",
              location.pathname === item.path
                ? "text-blue-600"
                : "text-gray-400 hover:text-gray-600"
            )}
          >
            <item.icon size={20} className={cn(location.pathname === item.path && "animate-in zoom-in duration-300")} />
            <span className="text-[10px] font-medium uppercase tracking-tight">{item.name.split(' ')[0]}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
