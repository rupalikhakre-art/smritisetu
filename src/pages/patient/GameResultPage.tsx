import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GameSession } from '../../types/game';
import { PatientStreakInfo } from '../../types/streak';
import { streakService } from '../../services/streak/streakService';
import { speechService } from '../../services/voice/speechSynthesisService';
import { bambooAudio } from '../../services/audio/bambooChimeAudio';
import { Sparkles, Home, HeartHandshake, Award, Flame, Users, ArrowRight } from 'lucide-react';

export const GameResultPage: React.FC = () => {
  const location = useLocation();
  const session = location.state?.session as GameSession | undefined;
  const [streakInfo, setStreakInfo] = useState<PatientStreakInfo | null>(null);

  useEffect(() => {
    // Record activity for today's streak
    streakService.recordTodayActivity();
    streakService.getPatientStreak().then(setStreakInfo);

    bambooAudio.playBambooChime(true);
    speechService.speak(
      "Wonderful! You have completed today's Smriti Xorani memory game beautifully. Your daily streak has been updated."
    );
  }, []);

  return (
    <div className="space-y-6 max-w-xl mx-auto text-center animate-calm-fade-in py-6">
      {/* Celebration Emblem */}
      <div className="w-28 h-28 mx-auto rounded-3xl bg-amber-100 dark:bg-amber-900/40 border-4 border-amber-400 dark:border-amber-600 flex items-center justify-center text-amber-700 dark:text-amber-300 shadow-warm">
        <Award className="w-16 h-16 animate-gentle-pulse" />
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300 text-sm font-bold border border-emerald-300 dark:border-emerald-700">
          <Sparkles className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          <span>বৰ ধুনিয়া হৈছে! (Well Done!)</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-stone-900 dark:text-stone-100">
          Memory Exercise Completed
        </h1>
        <p className="text-stone-600 dark:text-stone-400 text-base sm:text-lg font-medium">
          You engaged peacefully with our beloved North Eastern cultural symbols today.
        </p>
      </div>

      {/* CELEBRATORY STREAK PROGRESSION CARD */}
      {streakInfo && (
        <div className="bg-gradient-to-br from-amber-500 via-orange-600 to-amber-700 text-white rounded-3xl p-6 shadow-warm border-2 border-amber-300 text-left space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <Flame className="w-7 h-7 text-amber-200 fill-amber-300 animate-gentle-pulse" />
              </div>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-100">
                  Daily Streak Active
                </div>
                <div className="text-2xl font-black">
                  {streakInfo.currentStreak} Day Consistency! 🔥
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs font-bold text-amber-200">Community Rank</div>
              <div className="text-xl font-black">#{streakInfo.rankInCommunity}</div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm font-medium">
            <span className="text-amber-100">
              🏵️ <strong>Majuli Silk Emblem</strong> unlocked! Next reward at 14 days (Bihu Dhol 🥁).
            </span>
            <Link
              to="/patient"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-stone-900 font-bold hover:bg-amber-100 transition-colors shadow-sm shrink-0"
            >
              <Users className="w-4 h-4 text-amber-700" />
              <span>Cheer Friends</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-700" />
            </Link>
          </div>
        </div>
      )}

      {/* Gentle Reassurance Card */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm text-left space-y-3">
        <div className="flex items-center gap-3 text-stone-800 dark:text-stone-200 font-bold text-lg">
          <HeartHandshake className="w-6 h-6 text-amber-600 dark:text-amber-400" />
          <span>Caregiver Telemetry Recorded</span>
        </div>
        <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed">
          Your interaction has been safely preserved in your local device storage. Your son Bikram and ASHA worker Junmoni can review routine wellness updates.
        </p>
      </div>

      {/* Primary Action Return Home */}
      <div className="pt-4 flex flex-col gap-3">
        <Link
          to="/patient"
          className="touch-target-lg w-full py-4 px-8 rounded-2xl bg-amber-600 hover:bg-amber-700 active:scale-98 text-white font-extrabold text-xl shadow-warm-hover flex items-center justify-center gap-3 transition-all"
        >
          <Home className="w-6 h-6" />
          <span>Return Home (ঘৰলৈ উভতি যাওক)</span>
        </Link>

        <Link
          to="/caregiver"
          className="text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 font-semibold text-sm py-2 hover:underline"
        >
          View Caregiver Telemetry Dashboard →
        </Link>
      </div>
    </div>
  );
};
