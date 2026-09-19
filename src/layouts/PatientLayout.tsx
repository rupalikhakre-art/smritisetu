import React, { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, PhoneCall, Brain, CheckSquare } from 'lucide-react';
import { InactivityGuard } from '../components/patient/InactivityGuard';

const GUIDANCE_KEY = 'smritisetu_guidance_highlight';

interface GuidanceHighlight {
  tab: string;
  label: string;
  message: string;
  timestamp: string;
}

export const PatientLayout: React.FC = () => {
  const location = useLocation();
  const [guidedTab, setGuidedTab] = useState<string | null>(null);

  const checkGuidance = useCallback(() => {
    try {
      const stored = localStorage.getItem(GUIDANCE_KEY);
      if (stored) {
        const parsed: GuidanceHighlight = JSON.parse(stored);
        setGuidedTab(parsed.tab);
      } else {
        setGuidedTab(null);
      }
    } catch {
      setGuidedTab(null);
    }
  }, []);

  useEffect(() => {
    checkGuidance();
    // Poll every 3 seconds for caregiver guidance changes
    const interval = setInterval(checkGuidance, 3000);
    return () => clearInterval(interval);
  }, [checkGuidance]);

  const handleNavClick = (tabTo: string) => {
    // If this is the guided tab, clear the guidance
    if (guidedTab === tabTo) {
      localStorage.removeItem(GUIDANCE_KEY);
      setGuidedTab(null);
    }
  };

  const navItems = [
    { to: '/patient', label: 'Home', regional: 'ঘৰ', icon: Home },
    { to: '/patient/routine', label: 'Daily Care', regional: 'ৰুটিন', icon: CheckSquare },
    { to: '/patient/smriti-xorani', label: 'Smriti Xorani', regional: 'খেল', icon: Brain },
    { to: '/patient/contact', label: 'Family Call', regional: 'যোগাযোগ', icon: PhoneCall },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6">
      {/* Inactivity Guard — warns patient before alerting caregiver */}
      <InactivityGuard />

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
            const isGuided = guidedTab === item.to && !isActive;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => handleNavClick(item.to)}
                className={`touch-target-lg flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all ${
                  isActive
                    ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-950 dark:text-amber-200 font-bold border-2 border-amber-500 dark:border-amber-600 shadow-sm'
                    : isGuided
                    ? 'guidance-highlight text-amber-900 dark:text-amber-200 font-bold border-2'
                    : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 border-2 border-transparent'
                }`}
              >
                <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${isActive ? 'text-amber-800 dark:text-amber-300' : isGuided ? 'text-amber-700 dark:text-amber-300' : 'text-stone-500 dark:text-stone-500'}`} />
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
