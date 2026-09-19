import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { VoiceGuidanceButton } from '../../components/common/VoiceGuidanceButton';
import { streakService } from '../../services/streak/streakService';
import { PatientStreakInfo } from '../../types/streak';
import {
  Brain,
  Layers,
  Music,
  Mic,
  Camera,
  Sparkles,
  ArrowRight,
  Heart,
  ArrowLeft,
  Flame,
  Trophy,
  CheckCircle2,
  Users,
} from 'lucide-react';

export const SmritiXoraniGamePage: React.FC = () => {
  const navigate = useNavigate();
  const [streakInfo, setStreakInfo] = useState<PatientStreakInfo | null>(null);

  useEffect(() => {
    streakService.getPatientStreak().then(setStreakInfo);
  }, []);

  const games = [
    {
      to: '/patient/smriti-xorani/match',
      title: 'Cultural Motif Recognition',
      regionalTitle: 'সাংস্কৃতিক বস্তু চিনাক্তকৰণ (Motif Match)',
      description: 'Find beloved North Eastern cultural symbols among gentle choices. Muga silk, tea leaves, and Majuli masks.',
      cognitiveFocus: 'Visual Semantic Recognition',
      color: 'border-amber-300 dark:border-amber-700 bg-gradient-to-br from-white dark:from-stone-900 to-amber-50/60 dark:to-amber-900/10',
      iconBg: 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
      icon: Brain,
      tag: 'Gentle Focus',
    },
    {
      to: '/patient/smriti-xorani/pairs',
      title: 'Paat-Xonjok: Cultural Pair Match',
      regionalTitle: 'পাত-সংযোগ (Card Pair Memory)',
      description: 'Flip traditional handwoven cards to reveal matching regional patterns. Gentle delayed visuospatial recall.',
      cognitiveFocus: 'Visuospatial Working Memory',
      color: 'border-emerald-300 dark:border-emerald-700 bg-gradient-to-br from-white dark:from-stone-900 to-emerald-50/50 dark:to-emerald-900/10',
      iconBg: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
      icon: Layers,
      tag: 'Pair Match',
    },
    {
      to: '/patient/smriti-xorani/rhythm',
      title: 'Bihu Sondo: Rhythm Recall',
      regionalTitle: 'বিহু ছন্দ (Melodic Sequence Memory)',
      description: 'Listen to traditional folk instruments (Dhol, Pepa, Jaapi) and repeat the gentle melody in sequence.',
      cognitiveFocus: 'Auditory-Visual Sequential Recall',
      color: 'border-purple-300 dark:border-purple-700 bg-gradient-to-br from-white dark:from-stone-900 to-purple-50/50 dark:to-purple-900/10',
      iconBg: 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-700',
      icon: Music,
      tag: 'Folk Rhythm',
    },
    {
      to: '/patient/smriti-xorani/voice',
      title: 'Aawaj Chinibo: Family Voice',
      regionalTitle: 'আৱাজ চিনিব (Voice Recognition)',
      description: 'Listen to a voice and recognise which family member or care worker is speaking. A warm and personal memory exercise.',
      cognitiveFocus: 'Auditory Person Recognition',
      color: 'border-rose-300 dark:border-rose-700 bg-gradient-to-br from-white dark:from-stone-900 to-rose-50/50 dark:to-rose-900/10',
      iconBg: 'bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700',
      icon: Mic,
      tag: '🆕 Voice Game',
    },
    {
      to: '/patient/smriti-xorani/photo',
      title: 'Mukh Chinibo: Family Faces',
      regionalTitle: 'মুখ চিনিব (Photo & Video Recognition)',
      description: 'Watch a short video clip and use photo clues to recognise which family member or friend is shown. Warm and personal.',
      cognitiveFocus: 'Visual Person Recognition',
      color: 'border-violet-300 dark:border-violet-700 bg-gradient-to-br from-white dark:from-stone-900 to-violet-50/50 dark:to-violet-900/10',
      iconBg: 'bg-violet-100 dark:bg-violet-900/40 text-violet-800 dark:text-violet-300 border-violet-300 dark:border-violet-700',
      icon: Camera,
      tag: '🆕 Video Game',
    },
  ];

  return (
    <div className="space-y-6 animate-calm-fade-in max-w-4xl mx-auto">
      {/* Top Navigation & Greeting Header */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/patient')}
              type="button"
              className="w-11 h-11 rounded-2xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300 transition-colors"
              title="Return Home"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 text-xs font-bold mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span>সাংস্কৃতিক স্মৃতি সাধনা (Cognitive Memory Suite)</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100">
                Smriti Xorani (স্মৃতি সোঁৱৰণি)
              </h1>
              <p className="text-stone-600 dark:text-stone-400 text-sm sm:text-base mt-0.5 font-medium">
                Zero-frustration, culturally grounded memory exercises for joy, calm, and focus.
              </p>
            </div>
          </div>

          <VoiceGuidanceButton
            promptText="Welcome to Smriti Xorani. Choose a memory game below to maintain your 7 day memory streak with your friends. There is no hurry."
            label="Listen to Guidance"
          />
        </div>
      </div>

      {/* DEDICATED GAME STREAK & MILESTONE BANNER */}
      {streakInfo && (
        <section aria-label="Game Streak and Community Standing">
          <div className="bg-gradient-to-br from-amber-500 via-orange-600 to-amber-700 text-white rounded-3xl p-6 shadow-warm border-2 border-amber-300 relative overflow-hidden">
            {/* Background decorative flame silhouette */}
            <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-4 -translate-y-4">
              <Flame className="w-56 h-56 text-white" />
            </div>

            <div className="relative z-10 space-y-4">
              {/* Streak Top Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/20">
                <div className="flex items-center gap-3">
                  <div className="w-13 h-13 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-inner">
                    <Flame className="w-8 h-8 text-amber-200 fill-amber-300 animate-gentle-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl sm:text-3xl font-black">
                        {streakInfo.currentStreak} Day Memory Streak
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/25 text-amber-100">
                        ৭ দিনৰ ধাৰাবাহিকতা
                      </span>
                    </div>
                    <p className="text-amber-100 text-xs sm:text-sm font-medium">
                      Play 1 game today to keep your streak glowing and climb the community ranks!
                    </p>
                  </div>
                </div>

                {/* Friend Circle Standing */}
                <Link
                  to="/patient"
                  className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 transition-all text-xs sm:text-sm font-bold self-start sm:self-auto"
                >
                  <Trophy className="w-4 h-4 text-amber-200" />
                  <span>#{streakInfo.rankInCommunity} in Guwahati Seniors Circle</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-200" />
                </Link>
              </div>

              {/* 7-Day Consistency Week Bubbles */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
                <div>
                  <div className="text-xs font-bold text-amber-100 uppercase tracking-wider mb-2">
                    7-Day Consistency Tracker (সাপ্তাহিক প্ৰগতি)
                  </div>
                  <div className="flex items-center gap-2">
                    {streakInfo.weeklyHistory.map((day) => (
                      <div
                        key={day.date}
                        className={`flex flex-col items-center justify-center w-10 h-12 rounded-2xl text-xs font-bold transition-all shadow-sm ${
                          day.isCompleted
                            ? 'bg-amber-300 text-amber-950 scale-105 border-2 border-amber-200'
                            : day.isToday
                            ? 'bg-white/30 text-white border-2 border-dashed border-white animate-pulse'
                            : 'bg-white/10 text-amber-200 border border-white/10'
                        }`}
                      >
                        <span className="text-[11px] leading-tight opacity-90">{day.regionalDayName}</span>
                        {day.isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-800 stroke-[3] mt-0.5" />
                        ) : (
                          <span className="text-[10px] text-amber-200 mt-1">Today</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Milestone Roadmap Badges */}
                <div className="bg-black/15 p-3.5 rounded-2xl border border-white/20 backdrop-blur-xs">
                  <div className="text-[11px] font-bold text-amber-200 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>Milestones Roadmap (পুৰস্কাৰ)</span>
                    <span className="text-[10px] text-amber-100">Next: 14 Days</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {streakInfo.milestones.map((m) => (
                      <div
                        key={m.days}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          m.unlocked
                            ? 'bg-amber-300/90 text-amber-950 shadow-xs'
                            : 'bg-white/10 text-white/60 border border-dashed border-white/20'
                        }`}
                        title={`${m.title}: ${m.description}`}
                      >
                        <span className="text-base">{m.icon}</span>
                        <span className="text-[11px]">{m.days}d</span>
                        {m.unlocked && <span className="text-[9px] bg-emerald-700 text-white px-1 rounded-sm">✓</span>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ONE-TAP HERO: START TODAY'S RECOMMENDED GAME */}
      <section aria-label="Quick Start Game">
        <Link
          to="/patient/smriti-xorani/match"
          className="block group touch-target-lg bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white rounded-3xl p-6 sm:p-7 shadow-warm-hover border-2 border-amber-400 transition-all hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>One-Tap Simplicity • Strengthen Today's Streak</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Start Today's Recommended Game (আজিৰ খেল)
              </h2>
              <p className="text-amber-100 text-sm sm:text-base font-medium">
                Tap here to begin a calm session of Cultural Motif Recognition.
              </p>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-white text-amber-900 flex items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform shadow-md">
              <ArrowRight className="w-7 h-7 stroke-[3]" />
            </div>
          </div>
        </Link>
      </section>

      {/* FIVE DEDICATED MEMORY GAME CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {games.map((game) => {
          const Icon = game.icon;
          return (
            <Link
              key={game.to}
              to={game.to}
              className={`group touch-target-lg rounded-3xl border-2 p-4 sm:p-5 shadow-warm hover:shadow-warm-hover transition-all flex flex-col justify-between ${game.color} hover:scale-[1.02]`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shadow-sm shrink-0 ${game.iconBg}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/80 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-right leading-snug">
                    {game.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100 leading-snug">
                    {game.title}
                  </h3>
                  <div className="text-[11px] font-bold text-amber-800 dark:text-amber-400 mt-0.5 leading-snug">
                    {game.regionalTitle}
                  </div>
                </div>

                <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed font-medium">
                  {game.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-200/70 dark:border-stone-700/60 flex items-center justify-between text-xs font-bold text-stone-900 dark:text-stone-100">
                <span>Play This Game</span>
                <ArrowRight className="w-4 h-4 text-amber-800 dark:text-amber-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Community Connection Bar */}
      <div className="bg-amber-50/70 dark:bg-stone-900 rounded-2xl border border-amber-200 dark:border-stone-800 p-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-stone-700 dark:text-stone-300 text-sm">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-amber-700 dark:text-amber-400 shrink-0" />
          <span>
            Padmini Kalita (12d) & Hemanta Bora (8d) also practiced today! Keep up your wonderful streak.
          </span>
        </div>
        <Link
          to="/patient"
          className="text-xs font-bold px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition-colors shrink-0"
        >
          View Community Circle →
        </Link>
      </div>

      {/* Reassurance Footer */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-warm-border dark:border-stone-800 p-5 text-stone-600 dark:text-stone-400 text-sm flex items-center gap-3">
        <Heart className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>
          All exercises are adaptive and zero-penalty. If you hesitate or make an error, the system will gently assist you without pressure.
        </span>
      </div>
    </div>
  );
};
