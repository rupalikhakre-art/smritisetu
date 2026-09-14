import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GameSession } from '../../types/game';
import { speechService } from '../../services/voice/speechSynthesisService';
import { bambooAudio } from '../../services/audio/bambooChimeAudio';
import { Sparkles, Home, HeartHandshake, Award } from 'lucide-react';

export const GameResultPage: React.FC = () => {
  const location = useLocation();
  const session = location.state?.session as GameSession | undefined;

  useEffect(() => {
    bambooAudio.playBambooChime(true);
    speechService.speak(
      "Wonderful! You have completed today's Smriti Xorani memory game beautifully. Have a peaceful day."
    );
  }, []);

  return (
    <div className="space-y-6 max-w-xl mx-auto text-center animate-calm-fade-in py-6">
      {/* Celebration Emblem */}
      <div className="w-28 h-28 mx-auto rounded-3xl bg-amber-100 border-4 border-amber-400 flex items-center justify-center text-amber-700 shadow-warm">
        <Award className="w-16 h-16 animate-gentle-pulse" />
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-sm font-bold border border-emerald-300">
          <Sparkles className="w-4 h-4 text-emerald-700" />
          <span>বৰ ধুনিয়া হৈছে! (Well Done!)</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-stone-900">
          Memory Exercise Completed
        </h1>
        <p className="text-stone-600 text-lg font-medium">
          You engaged peacefully with our beloved North Eastern cultural symbols today.
        </p>
      </div>

      {/* Gentle Reassurance Card */}
      <div className="bg-white rounded-3xl border border-warm-border p-6 shadow-warm text-left space-y-3">
        <div className="flex items-center gap-3 text-stone-800 font-bold text-lg">
          <HeartHandshake className="w-6 h-6 text-amber-600" />
          <span>Caregiver Telemetry Recorded</span>
        </div>
        <p className="text-stone-600 text-sm leading-relaxed">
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
          className="text-stone-600 hover:text-stone-900 font-semibold text-sm py-2 hover:underline"
        >
          View Caregiver Telemetry Dashboard →
        </Link>
      </div>
    </div>
  );
};
