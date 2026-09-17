import React from 'react';
import { Link } from 'react-router-dom';
import { OnlineStatusBadge } from '../components/common/OnlineStatusBadge';
import { DEMO_PATIENT } from '../data/seedData';
import {
  Heart,
  Brain,
  Activity,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  WifiOff,
  Users,
  Compass,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-12 py-6 max-w-5xl mx-auto px-4 sm:px-6 animate-calm-fade-in">
      {/* Hero Welcome Banner */}
      <div className="text-center space-y-4 max-w-3xl mx-auto pt-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700 text-xs sm:text-sm font-bold">
          <Sparkles className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          <span>Smart India Hackathon • North Eastern Health Innovation</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-stone-900 dark:text-stone-100 tracking-tight leading-tight">
          SMRITI SETU <span className="text-amber-700 dark:text-amber-400 block sm:inline">(স্মৃতি সেতু)</span>
        </h1>

        <p className="text-stone-700 dark:text-stone-300 text-lg sm:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
          "The Memory Bridge" — An offline-first, culturally localized cognitive-support and routine-assistance platform for elderly dementia patients and caregivers in North East India.
        </p>
      </div>

      {/* TWO PRIMARY PORTAL TOUCHPOINTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* TOUCHPOINT 1: ELDERLY PATIENT LAUNCHER */}
        <Link
          to="/patient"
          className="group touch-target-lg bg-gradient-to-b from-white dark:from-stone-900 to-amber-50/40 dark:to-amber-900/10 rounded-3xl border-3 border-amber-300 dark:border-amber-700 hover:border-amber-500 dark:hover:border-amber-500 p-8 shadow-warm hover:shadow-warm-hover transition-all flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/40 border-2 border-amber-300 dark:border-amber-700 flex items-center justify-center text-amber-900 dark:text-amber-300 shadow-sm group-hover:scale-110 transition-transform">
              <Brain className="w-8 h-8 text-amber-800 dark:text-amber-400" />
            </div>

            <div>
              <span className="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider block">
                Touchpoint 1 • Elderly Patient
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100 mt-1">
                Patient Launcher
              </h2>
              <div className="text-amber-800 dark:text-amber-400 font-bold text-base mt-0.5">
                অনন্যা দেৱীৰ বাবে (For Ananya Devi)
              </div>
            </div>

            <p className="text-stone-600 dark:text-stone-400 text-sm sm:text-base leading-relaxed font-medium">
              Ultra-simplified, zero-frustration daily launcher. Includes one-tap voice guidance, daily tea & hydration checklist, and the <strong>Smriti Xorani</strong> memory game.
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-amber-200/80 dark:border-amber-800/60 flex items-center justify-between font-bold text-amber-900 dark:text-amber-300">
            <span>Enter Patient Portal</span>
            <div className="w-10 h-10 rounded-full bg-amber-500 dark:bg-amber-600 text-white flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-sm">
              <ArrowRight className="w-5 h-5 stroke-[3]" />
            </div>
          </div>
        </Link>

        {/* TOUCHPOINT 2: CAREGIVER & ASHA TELEMETRY HUB */}
        <Link
          to="/caregiver"
          className="group touch-target-lg bg-gradient-to-b from-white dark:from-stone-900 to-sky-50/30 dark:to-sky-900/10 rounded-3xl border-3 border-stone-300 dark:border-stone-700 hover:border-sky-500 dark:hover:border-sky-600 p-8 shadow-warm hover:shadow-warm-hover transition-all flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-sky-100 dark:bg-sky-900/40 border-2 border-sky-300 dark:border-sky-700 flex items-center justify-center text-sky-900 dark:text-sky-300 shadow-sm group-hover:scale-110 transition-transform">
              <Activity className="w-8 h-8 text-sky-800 dark:text-sky-400" />
            </div>

            <div>
              <span className="text-xs font-bold text-sky-800 dark:text-sky-400 uppercase tracking-wider block">
                Touchpoint 2 & 3 • Family & ASHA
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100 mt-1">
                Caregiver & ASHA Hub
              </h2>
              <div className="text-sky-800 dark:text-sky-400 font-bold text-base mt-0.5">
                বিক্ৰম আৰু আশা কৰ্মী (For Caregivers)
              </div>
            </div>

            <p className="text-stone-600 dark:text-stone-400 text-sm sm:text-base leading-relaxed font-medium">
              Real-time cognitive stability telemetry, 7-day longitudinal retention charts, circadian sundowning drift indicators, and ABHA/PHC profile management.
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-stone-200/80 dark:border-stone-700/60 flex items-center justify-between font-bold text-stone-900 dark:text-stone-100">
            <span>Open Telemetry Hub</span>
            <div className="w-10 h-10 rounded-full bg-stone-900 dark:bg-stone-700 text-white flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-sm">
              <ArrowRight className="w-5 h-5 stroke-[3]" />
            </div>
          </div>
        </Link>
      </div>

      {/* CORE PHILOSOPHY & SIH INNOVATION HIGHLIGHTS */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-8 shadow-warm space-y-6">
        <h3 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100 text-center">
          Engineered For North Eastern Regional Healthcare Realities
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 flex items-center justify-center font-bold">
              <Heart className="w-5 h-5" />
            </div>
            <div className="font-extrabold text-stone-900 dark:text-stone-100 text-base">Zero-Penalty Interaction</div>
            <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
              No red crosses, failure buzzers, or scary alerts. If an elder hesitates or selects incorrectly, distractors gently fade and the correct target softly pulses with amber light.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold">
              <WifiOff className="w-5 h-5" />
            </div>
            <div className="font-extrabold text-stone-900 dark:text-stone-100 text-base">True Local-First Offline</div>
            <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
              Operates 100% offline via IndexedDB. Routine checks and memory exercises work seamlessly in remote hills and tea estates. Automatically syncs when connectivity returns.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/40 text-sky-800 dark:text-sky-300 flex items-center justify-center font-bold">
              <Compass className="w-5 h-5" />
            </div>
            <div className="font-extrabold text-stone-900 dark:text-stone-100 text-base">Culturally Grounded Anchors</div>
            <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
              Muga silk weaving, Majuli masks, Assam tea leaves, Jaapi, and Kaziranga rhinos anchor familiar emotional warmth without generic Western imagery.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
