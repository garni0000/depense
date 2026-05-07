import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Receipt, Target, Settings, LogOut, WifiOff } from 'lucide-react';
import { logout } from '../lib/firebase';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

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
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">EcoTrack</h1>
            <AnimatePresence>
              {!isOnline && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="w-8 h-8 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center"
                  title="Hors-ligne"
                >
                  <WifiOff size={14} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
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
      <header className="md:hidden glass p-4 sticky top-0 z-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">EcoTrack</h1>
          <AnimatePresence>
            {!isOnline && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 text-[10px] font-bold uppercase flex items-center gap-1"
              >
                <WifiOff size={10} /> Mode Hors-ligne
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button
          onClick={logout}
          className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400"
          title="Déconnexion"
        >
          <LogOut size={20} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-12 max-w-7xl mx-auto w-full overflow-x-hidden">
        {children}
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="md:hidden fixed bottom-6 left-6 right-6 glass rounded-3xl p-2 flex justify-between items-center z-50 shadow-2xl shadow-slate-200">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex-1 flex flex-col items-center gap-1 py-2 transition-all rounded-[20px]",
              location.pathname === item.path
                ? "bg-slate-900 text-white shadow-lg"
                : "text-slate-400"
            )}
          >
            <item.icon size={20} className={cn(location.pathname === item.path && "animate-in zoom-in duration-300")} />
            <span className="text-[9px] font-bold uppercase tracking-widest">{item.name.split(' ')[0]}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
