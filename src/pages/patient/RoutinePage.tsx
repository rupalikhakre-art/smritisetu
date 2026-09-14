import React from 'react';
import { RoutineChecklist } from '../../components/patient/RoutineChecklist';
import { VoiceGuidanceButton } from '../../components/common/VoiceGuidanceButton';
import { Heart, Sparkles } from 'lucide-react';

export const RoutinePage: React.FC = () => {
  return (
    <div className="space-y-6 animate-calm-fade-in">
      {/* Header Banner */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>দৈনন্দিন পৰিচৰ্যা (Daily Care)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100">
              Daily Care Routine
            </h1>
            <p className="text-stone-600 dark:text-stone-400 text-base mt-1">
              Take your time with each routine. Tap the card or checkmark when completed.
            </p>
          </div>

          <VoiceGuidanceButton
            promptText="Here is your daily care schedule. Have your morning ginger tea, take your morning blood pressure tablet, stay hydrated with fresh water, and enjoy your memory exercise."
            label="Listen to Routine"
          />
        </div>
      </div>

      {/* Routine Checklist */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm">
        <RoutineChecklist />
      </div>

      {/* Reassurance Footer Card */}
      <div className="bg-amber-50/70 dark:bg-amber-900/20 rounded-2xl border border-amber-200/80 dark:border-amber-800/50 p-5 flex items-center gap-3 text-stone-700 dark:text-stone-300 text-sm">
        <Heart className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
        <div>
          <span className="font-bold block text-stone-900 dark:text-stone-100">There is no hurry.</span>
          <span>Every step you complete supports your comfort, health, and peace of mind.</span>
        </div>
      </div>
    </div>
  );
};
