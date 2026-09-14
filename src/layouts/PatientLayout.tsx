import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, PhoneCall, Brain, CheckSquare } from 'lucide-react';

export const PatientLayout: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { to: '/patient', label: 'Home', regional: 'ঘৰ', icon: Home },
    { to: '/patient/routine', label: 'Daily Care', regional: 'ৰুটিন', icon: CheckSquare },
    { to: '/patient/smriti-xorani', label: 'Smriti Xorani', regional: 'খেল', icon: Brain },
    { to: '/patient/contact', label: 'Family Call', regional: 'যোগাযোগ', icon: PhoneCall },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6">
      {/* Patient Main Viewport */}
      <div className="pb-24">
        <Outlet />
      </div>

      {/* Large Elderly-Friendly Bottom Navigation Bar */}
      <nav 
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#1E1C19]/95 backdrop-blur-md border-t-2 border-warm-border dark:border-stone-800 px-3 py-2 shadow-lg"
        aria-label="Patient Navigation"
      >
        <div className="max-w-xl mx-auto grid grid-cols-4 gap-1 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`touch-target-lg flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all ${
                  isActive
                    ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-950 dark:text-amber-200 font-bold border-2 border-amber-500 dark:border-amber-600 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 border-2 border-transparent'
                }`}
              >
                <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${isActive ? 'text-amber-800 dark:text-amber-300' : 'text-stone-500 dark:text-stone-500'}`} />
                <span className="text-xs sm:text-sm mt-0.5 leading-tight">{item.label}</span>
                <span className="text-[11px] text-stone-500 dark:text-stone-500 leading-none">{item.regional}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
