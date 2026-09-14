import React, { useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { OnlineStatusBadge } from '../components/common/OnlineStatusBadge';
import { storageRepo } from '../services/storage/storageRepository';
import { useTheme } from '../contexts/ThemeContext';
import { User, Activity, HeartHandshake, ShieldCheck, Moon, Sun } from 'lucide-react';

export const RootLayout: React.FC = () => {
  const location = useLocation();
  const isPatientRoute = location.pathname.startsWith('/patient');
  const isCaregiverRoute = location.pathname.startsWith('/caregiver');
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    // Ensure storage is seeded on startup
    storageRepo.initialize();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-[#1A1814] text-[#1C1917] dark:text-[#F5F0E8]">
      {/* Top Application Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#1E1C19]/95 backdrop-blur-md border-b border-warm-border dark:border-stone-800 px-4 py-3 sm:px-6 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo & Name */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-700 flex items-center justify-center text-amber-800 shadow-sm group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 48 48" fill="none" className="w-6 h-6" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 32C14 20 34 20 40 32" stroke="#D97706" strokeWidth="4" strokeLinecap="round"/>
                <path d="M15 32V26M24 32V23M33 32V26" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M24 10C19 14 19 19 24 22C29 19 29 14 24 10Z" fill="#15803D"/>
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-stone-900 dark:text-stone-100">SMRITI SETU</span>
                <span className="text-amber-700 dark:text-amber-400 font-semibold text-sm sm:text-base hidden sm:inline">(স্মৃতি সেতু)</span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 font-medium">Cognitive Support & Caregiver Telemetry • North East India</p>
            </div>
          </Link>

          {/* Right Section: Sync Badge, Navigation Switcher & Dark Mode Toggle */}
          <div className="flex items-center gap-2 sm:gap-4 ml-auto">
            <OnlineStatusBadge />

            {/* Quick Portal Switcher */}
            <div className="flex items-center bg-stone-100 dark:bg-stone-800 p-1 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold">
              <Link
                to="/patient"
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  isPatientRoute
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm border border-stone-200/80 dark:border-stone-600 font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <User className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span>Patient</span>
              </Link>
              <Link
                to="/caregiver"
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  isCaregiverRoute
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm border border-stone-200/80 dark:border-stone-600 font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
                <span>Caregiver / ASHA</span>
              </Link>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              type="button"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all hover:scale-105 active:scale-95 ${
                isDark
                  ? 'bg-stone-700 border-stone-600 text-amber-300 hover:bg-stone-600'
                  : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
              }`}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Routed Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Ethical Medical Disclaimer Footer */}
      <footer className="border-t border-warm-border dark:border-stone-800 bg-[#F5F2EB] dark:bg-[#171512] py-4 px-4 text-center text-xs text-stone-600 dark:text-stone-400">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-500 shrink-0" />
            <span>Support & routine observation platform. Not a medical diagnostic device.</span>
          </div>
          <div className="flex items-center gap-2 text-stone-500 dark:text-stone-500">
            <span>Built for Smart India Hackathon</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-600" />
              <span>Assam & North East India</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
