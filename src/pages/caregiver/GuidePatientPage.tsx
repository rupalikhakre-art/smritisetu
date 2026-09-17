import React, { useState, useEffect } from 'react';
import {
  Home,
  CheckSquare,
  Brain,
  PhoneCall,
  Navigation,
  Sparkles,
  X,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

interface GuidanceHighlight {
  tab: string;
  label: string;
  message: string;
  timestamp: string;
}

const GUIDANCE_KEY = 'smritisetu_guidance_highlight';

const patientTabs = [
  {
    to: '/patient',
    label: 'Home',
    regional: 'ঘৰ',
    icon: Home,
    description: 'Guide the patient to their home dashboard with daily greeting, weather, and voice guidance.',
    color: 'from-amber-500 to-amber-700',
    lightBg: 'bg-amber-50 dark:bg-amber-900/20',
    borderColor: 'border-amber-300 dark:border-amber-700',
    activeRing: 'ring-amber-400',
  },
  {
    to: '/patient/routine',
    label: 'Daily Care',
    regional: 'ৰুটিন',
    icon: CheckSquare,
    description: 'Direct patient to their daily care checklist — tea, medication, hydration, and exercises.',
    color: 'from-emerald-500 to-emerald-700',
    lightBg: 'bg-emerald-50 dark:bg-emerald-900/20',
    borderColor: 'border-emerald-300 dark:border-emerald-700',
    activeRing: 'ring-emerald-400',
  },
  {
    to: '/patient/smriti-xorani',
    label: 'Smriti Xorani',
    regional: 'খেল',
    icon: Brain,
    description: 'Encourage the patient to play cognitive memory games with cultural motifs and Bihu rhythms.',
    color: 'from-purple-500 to-purple-700',
    lightBg: 'bg-purple-50 dark:bg-purple-900/20',
    borderColor: 'border-purple-300 dark:border-purple-700',
    activeRing: 'ring-purple-400',
  },
  {
    to: '/patient/contact',
    label: 'Family Call',
    regional: 'যোগাযোগ',
    icon: PhoneCall,
    description: 'Prompt the patient to reach out to family members or the ASHA health worker.',
    color: 'from-sky-500 to-sky-700',
    lightBg: 'bg-sky-50 dark:bg-sky-900/20',
    borderColor: 'border-sky-300 dark:border-sky-700',
    activeRing: 'ring-sky-400',
  },
];

export const GuidePatientPage: React.FC = () => {
  const [activeGuidance, setActiveGuidance] = useState<GuidanceHighlight | null>(null);
  const [justSet, setJustSet] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(GUIDANCE_KEY);
    if (stored) {
      try {
        setActiveGuidance(JSON.parse(stored));
      } catch {
        setActiveGuidance(null);
      }
    }
  }, []);

  const handleSelectTab = (tab: typeof patientTabs[number]) => {
    const guidance: GuidanceHighlight = {
      tab: tab.to,
      label: tab.label,
      message: `Please open ${tab.label}`,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem(GUIDANCE_KEY, JSON.stringify(guidance));
    setActiveGuidance(guidance);
    setJustSet(tab.to);

    // Clear the "just set" animation after 2 seconds
    setTimeout(() => setJustSet(null), 2000);
  };

  const handleClearGuidance = () => {
    localStorage.removeItem(GUIDANCE_KEY);
    setActiveGuidance(null);
  };

  return (
    <div className="space-y-6 animate-calm-fade-in">
      {/* Header */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-5 sm:p-6 shadow-warm">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-purple-600 text-white flex items-center justify-center shadow-sm">
            <Navigation className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100">
              Guide Patient
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5">
              Remotely highlight a tab on the patient's screen to gently guide them.
            </p>
          </div>
        </div>

        <div className="mt-3 p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-900/20 border border-amber-200/80 dark:border-amber-800/50 text-xs sm:text-sm text-stone-600 dark:text-stone-400 font-medium flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>
            Tap a tab below to make it glow and pulse on the patient's device. The highlight clears automatically when they tap it.
          </span>
        </div>
      </div>

      {/* Active Guidance Status */}
      {activeGuidance && (
        <div className="bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent border-2 border-emerald-400 dark:border-emerald-600 rounded-3xl p-5 shadow-warm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="font-extrabold text-stone-900 dark:text-stone-100 text-sm sm:text-base">
                Currently Highlighting: <span className="text-emerald-700 dark:text-emerald-300">{activeGuidance.label}</span>
              </div>
              <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">
                The patient's "{activeGuidance.label}" tab is glowing with a guidance pulse.
              </p>
            </div>
          </div>

          <button
            onClick={handleClearGuidance}
            type="button"
            className="px-4 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-red-50 dark:hover:bg-red-900/30 text-stone-700 dark:text-stone-300 hover:text-red-700 dark:hover:text-red-400 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shrink-0 border border-stone-200 dark:border-stone-700 transition-all"
          >
            <X className="w-4 h-4" />
            <span>Clear Guidance</span>
          </button>
        </div>
      )}

      {/* Tab Selection Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {patientTabs.map((tab) => {
          const Icon = tab.icon;
          const isCurrentlyGuided = activeGuidance?.tab === tab.to;
          const wasJustSet = justSet === tab.to;

          return (
            <button
              key={tab.to}
              type="button"
              onClick={() => handleSelectTab(tab)}
              className={`group relative text-left p-5 sm:p-6 rounded-3xl border-2 transition-all duration-300 shadow-warm hover:shadow-warm-hover ${
                isCurrentlyGuided
                  ? `${tab.lightBg} ${tab.borderColor} ring-2 ${tab.activeRing} ring-offset-2 dark:ring-offset-stone-950`
                  : 'bg-white dark:bg-stone-900 border-warm-border dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
              } ${wasJustSet ? 'scale-[0.97]' : 'hover:-translate-y-0.5 active:scale-[0.98]'}`}
            >
              {/* Guided badge */}
              {isCurrentlyGuided && (
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider animate-gentle-pulse">
                  Active
                </div>
              )}

              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tab.color} text-white flex items-center justify-center shadow-md shrink-0 group-hover:scale-105 transition-transform`}>
                  <Icon className="w-7 h-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg font-black text-stone-900 dark:text-stone-100">
                      {tab.label}
                    </span>
                    <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {tab.regional}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-medium leading-relaxed">
                    {tab.description}
                  </p>
                </div>
              </div>

              {/* Tap to guide call-to-action */}
              {!isCurrentlyGuided && (
                <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-stone-400 dark:text-stone-500 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                  <span>Tap to highlight this tab</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Help note */}
      <div className="bg-stone-50 dark:bg-stone-800/50 rounded-2xl p-4 border border-stone-200 dark:border-stone-700 text-center">
        <p className="text-xs text-stone-500 dark:text-stone-400 font-medium leading-relaxed">
          The patient will see a glowing amber pulse on the selected tab in their bottom navigation bar, along with a gentle "Tap Here" badge.
          The highlight automatically clears once they tap the guided tab.
        </p>
      </div>
    </div>
  );
};
