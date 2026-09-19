import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { VoiceGuidanceButton } from '../../components/common/VoiceGuidanceButton';
import { WeatherPill } from '../../components/patient/WeatherPill';
import { RoutineChecklist } from '../../components/patient/RoutineChecklist';
import { storageRepo } from '../../services/storage/storageRepository';
import { Patient } from '../../types/patient';
import { RoutineCompletion } from '../../types/routine';
import { CommunityPanel } from '../../components/patient/CommunityPanel';
import { LostModeButton } from '../../components/patient/LostModeButton';
import { Sparkles, ArrowRight, Brain, PhoneCall, Calendar, Clock, Layers, Music } from 'lucide-react';

export const PatientDashboard: React.FC = () => {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [todayCompletions, setTodayCompletions] = useState<RoutineCompletion[]>([]);

  useEffect(() => {
    storageRepo.getPatient().then(setPatient);
    storageRepo.getTodayCompletions().then(setTodayCompletions);

    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }));
    };
    updateClock();
    const timer = setInterval(updateClock, 10000);
    return () => clearInterval(timer);
  }, []);

  const todayDateFormatted = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  // Gap 4: Dynamic voice script — generated from time-of-day + real completion data
  const buildGuidanceScript = (): string => {
    const name = patient?.name || 'Ananya Baideo';
    const hour = new Date().getHours();
    const completedCount = todayCompletions.filter(c => c.completed).length;

    const greeting =
      hour < 12 ? `Subho praata, ${name}! Good morning!` :
      hour < 17 ? `Namaskar, ${name}! Good afternoon!` :
                  `Saandha bhal hok, ${name}! Good evening!`;

    const teaDone   = todayCompletions.some(c => c.completed && c.routineId?.includes('tea'));
    const medDone   = todayCompletions.some(c => c.completed && c.routineId?.includes('med'));
    const waterDone = todayCompletions.some(c => c.completed && c.routineId?.includes('water'));

    const reminders: string[] = [];
    if (!teaDone)   reminders.push('Please have your warm ginger tea.');
    if (!medDone)   reminders.push('Remember to take your medicine with a glass of water.');
    if (!waterDone) reminders.push('Drink some water and stay hydrated.');

    const routineStatus = completedCount === 0
      ? "You have not started your routines yet today. Let's begin gently."
      : reminders.length === 0
      ? `You have completed all ${completedCount} routines today. Excellent work!`
      : reminders.join(' ');

    const timePrompt =
      hour < 12 ? 'It is a beautiful morning along the Brahmaputra. ' :
      hour < 17 ? 'The afternoon is peaceful and calm today. ' :
                  'It is a gentle evening. Rest and relax. ';

    return `${greeting} ${timePrompt}${routineStatus} Your care team is always here with you.`;
  };

  const guidanceScript = buildGuidanceScript();

  return (
    <div className="space-y-7 animate-calm-fade-in max-w-4xl mx-auto">
      {/* TOP REGIONAL WELCOME HERO CARD WITH BRAHMAPUTRA AMBIENT GRADIENT */}
      <div className="relative overflow-hidden bg-gradient-to-br from-white dark:from-stone-900 via-amber-50/60 dark:via-amber-900/10 to-emerald-50/40 dark:to-emerald-900/10 rounded-3xl border-2 border-amber-200/90 dark:border-amber-800/60 p-6 sm:p-8 shadow-warm">
        {/* Subtle decorative river wave backdrop */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-amber-200/20 dark:bg-amber-700/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-64 h-64 bg-emerald-200/20 dark:bg-emerald-700/10 rounded-full blur-3xl pointer-events-none" />

        {/* Date, Time & Weather Status Row */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-stone-200/80 dark:border-stone-700/60">
          <div className="flex flex-wrap items-center gap-2.5 text-stone-700 dark:text-stone-300 text-xs sm:text-sm font-bold">
            <div className="flex items-center gap-1.5 bg-white dark:bg-stone-800 px-3 py-1 rounded-full border border-stone-200 dark:border-stone-700 shadow-sm">
              <Calendar className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <span>{todayDateFormatted}</span>
            </div>
            {currentTime && (
              <div className="flex items-center gap-1.5 bg-white dark:bg-stone-800 px-3 py-1 rounded-full border border-stone-200 dark:border-stone-700 shadow-sm">
                <Clock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span className="font-mono">{currentTime}</span>
              </div>
            )}
            <span className="text-amber-900 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-900/40 px-2.5 py-0.5 rounded-full text-xs font-semibold">
              শান্তিময় দিন (Peaceful Day)
            </span>
          </div>

          <WeatherPill />
        </div>

        {/* Big Heartfelt Regional Greeting */}
        <div className="relative z-10 pt-5 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-amber-800 dark:text-amber-400 text-sm md:text-base font-extrabold tracking-wide">
              <span>নমস্কাৰ (Namaskar)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
              <span className="text-stone-500 dark:text-stone-400 font-semibold">Assam Care Portal</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-stone-900 dark:text-stone-100 tracking-tight leading-tight">
              Welcome, {patient?.name || 'Ananya Devi'}
            </h1>
            <p className="text-stone-600 dark:text-stone-400 text-base sm:text-lg font-medium max-w-xl">
              May your day be peaceful, calm, and filled with pleasant regional memories.
            </p>
          </div>

          {/* Culturally Grounded Avatar Badge */}
          <div className="hidden md:flex flex-col items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-400 to-amber-600 text-white font-black text-2xl shadow-md border-3 border-amber-200 shrink-0">
            <span>AD</span>
            <span className="text-[10px] font-bold tracking-wider uppercase text-amber-100 mt-0.5">Guwahati</span>
          </div>
        </div>
      </div>

      {/* HERO VOICE GUIDANCE BUTTON */}
      <section aria-label="Audio Guidance">
        <VoiceGuidanceButton
          promptText={guidanceScript}
          label="Listen to Today's Guidance"
          size="hero"
        />
      </section>

      {/* HERO FEATURE: SMRITI XORANI GAME SUITE LAUNCHER */}
      <section aria-label="Smriti Xorani Game Suite">
        <Link
          to="/patient/smriti-xorani"
          className="block group touch-target-lg bg-gradient-to-br from-amber-600 via-amber-700 to-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-warm-hover border-3 border-amber-400/90 transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden"
        >
          {/* Subtle woven background pattern overlay */}
          <div className="absolute inset-0 bg-radial-gradient opacity-10 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 text-white text-xs sm:text-sm font-bold backdrop-blur-md border border-white/30">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Hero Feature • Cultural Cognitive Suite</span>
              </div>

              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight">
                  Play Smriti Xorani (স্মৃতি সোঁৱৰণি)
                </h2>
                <div className="text-amber-200 font-bold text-sm sm:text-base">
                  3 Culturally Grounded Memory Exercises: Motif Match • Pair Memory • Bihu Rhythm
                </div>
              </div>

              <p className="text-stone-200 text-sm sm:text-base max-w-xl font-medium leading-relaxed">
                Therapeutic memory exercises with Muga silk, tea leaves, and Majuli masks. Zero-frustration with gentle golden assistance and bamboo chimes.
              </p>

              {/* Game Badge Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/15 text-white text-xs font-semibold backdrop-blur-sm">
                  <Brain className="w-3.5 h-3.5 text-amber-300" />
                  Motif Match
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/15 text-white text-xs font-semibold backdrop-blur-sm">
                  <Layers className="w-3.5 h-3.5 text-emerald-300" />
                  Paat-Xonjok (Pairs)
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/15 text-white text-xs font-semibold backdrop-blur-sm">
                  <Music className="w-3.5 h-3.5 text-purple-300" />
                  Bihu Sondo (Rhythm)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0 self-start md:self-auto">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-inner group-hover:scale-110 transition-transform">
                <Brain className="w-10 h-10 sm:w-12 sm:h-12 text-amber-300" />
              </div>
              <div className="w-12 h-12 rounded-full bg-white text-stone-900 flex items-center justify-center shadow-lg group-hover:translate-x-1 transition-transform">
                <ArrowRight className="w-6 h-6 stroke-[3] text-amber-700" />
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* DAILY ROUTINE SECTION */}
      <section aria-label="Today's Care Routine" className="bg-white dark:bg-stone-900 rounded-3xl border-2 border-warm-border dark:border-stone-800 p-6 sm:p-7 shadow-warm">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider mb-0.5">
              <span>দৈনন্দিন পৰিচৰ্যা</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100">Today's Daily Care</h2>
            <p className="text-stone-500 dark:text-stone-400 text-xs sm:text-sm mt-0.5">Tap each card after having your tea or medication</p>
          </div>
          <Link
            to="/patient/routine"
            className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-900 dark:text-amber-300 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors border border-amber-200 dark:border-amber-800 shadow-sm"
          >
            <span>View All (5)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <RoutineChecklist maxItems={3} />
      </section>

      {/* COMMUNITY PANEL — Fellow members on their care journey */}
      <CommunityPanel />

      {/* LOST MODE — Emergency location alert */}
      <section aria-label="Lost Mode Emergency">
        <LostModeButton />
      </section>

      {/* QUICK EMERGENCY / CAREGIVER CALL BUTTON */}
      <section aria-label="Emergency and Family Connect">
        <Link
          to="/patient/contact"
          className="touch-target-lg w-full bg-gradient-to-r from-stone-100 dark:from-stone-900 via-white dark:via-stone-900 to-emerald-50/60 dark:to-emerald-900/10 hover:to-emerald-100/60 dark:hover:to-emerald-900/20 border-2 border-stone-300 dark:border-stone-700 hover:border-emerald-500 dark:hover:border-emerald-600 rounded-3xl p-5 flex items-center justify-between text-stone-800 dark:text-stone-200 transition-all shadow-sm group"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform border border-emerald-300 dark:border-emerald-700">
              <PhoneCall className="w-7 h-7 text-emerald-800 dark:text-emerald-400" />
            </div>
            <div>
              <div className="font-extrabold text-base sm:text-lg text-stone-900 dark:text-stone-100">
                Call Son Bikram or ASHA Worker Junmoni
              </div>
              <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 font-medium mt-0.5">
                পৰিয়ালৰ সদস্য বা স্বাস্থ্যকৰ্মীক ফোন কৰক • Instant Connect
              </div>
            </div>
          </div>
          <span className="text-xs sm:text-sm font-extrabold px-4 py-2.5 bg-emerald-700 text-white rounded-2xl shadow-sm group-hover:bg-emerald-800 transition-colors">
            Tap to Call
          </span>
        </Link>
      </section>
    </div>
  );
};
