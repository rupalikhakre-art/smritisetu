import React, { useState, useEffect } from 'react';
import { RoutineItem, RoutineCompletion } from '../../types/routine';
import { storageRepo } from '../../services/storage/storageRepository';
import { bambooAudio } from '../../services/audio/bambooChimeAudio';
import { speechService } from '../../services/voice/speechSynthesisService';
import { Coffee, Pill, Droplets, Brain, Moon, Check, Volume2, Sparkles, CheckCircle2 } from 'lucide-react';

interface RoutineChecklistProps {
  maxItems?: number;
  onUpdate?: () => void;
}

export const RoutineChecklist: React.FC<RoutineChecklistProps> = ({ maxItems, onUpdate }) => {
  const [routines, setRoutines] = useState<RoutineItem[]>([]);
  const [completions, setCompletions] = useState<RoutineCompletion[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const r = await storageRepo.getRoutines();
      const c = await storageRepo.getTodayCompletions();
      setRoutines(r);
      setCompletions(c);
    } catch (e) {
      console.warn('Error loading routines:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggle = async (routineId: string) => {
    bambooAudio.playSoftClick();
    await storageRepo.toggleRoutineCompletion(routineId);
    await loadData();
    onUpdate?.();
  };

  const handleSpeakItem = (e: React.MouseEvent, prompt: string) => {
    e.stopPropagation();
    speechService.speak(prompt);
  };

  const getCategoryTheme = (category: string, isCompleted: boolean) => {
    switch (category) {
      case 'tea':
        return {
          icon: <Coffee className="w-6 h-6 text-amber-800" />,
          bg: isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800 border border-amber-200',
        };
      case 'medication':
        return {
          icon: <Pill className="w-6 h-6 text-emerald-800" />,
          bg: isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-emerald-100 text-emerald-800 border border-emerald-200',
        };
      case 'hydration':
        return {
          icon: <Droplets className="w-6 h-6 text-sky-800" />,
          bg: isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800 border border-sky-200',
        };
      case 'memory':
        return {
          icon: <Brain className="w-6 h-6 text-purple-800" />,
          bg: isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800 border border-purple-200',
        };
      case 'exercise':
      default:
        return {
          icon: <Moon className="w-6 h-6 text-stone-700" />,
          bg: isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-700 border border-stone-200',
        };
    }
  };

  const itemsToDisplay = maxItems ? routines.slice(0, maxItems) : routines;

  if (loading) {
    return (
      <div className="py-8 text-center text-stone-500 font-medium">
        Loading today's care checklist...
      </div>
    );
  }

  const completedCount = completions.filter(c => c.completed).length;
  const progressPct = routines.length > 0 ? Math.round((completedCount / routines.length) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Progress reassurance bar */}
      <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
            {completedCount}/{routines.length}
          </div>
          <div>
            <div className="text-xs sm:text-sm font-bold text-stone-800">
              Daily Care Progress ({progressPct}% Complete)
            </div>
            <div className="text-[11px] text-stone-500 font-medium">
              Take your time throughout the day with comfort
            </div>
          </div>
        </div>

        {/* Mini progress bar */}
        <div className="w-full sm:w-44 bg-stone-200 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-emerald-600 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {itemsToDisplay.map((item) => {
        const isCompleted = completions.some(c => c.routineId === item.id && c.completed);
        const theme = getCategoryTheme(item.category, isCompleted);

        return (
          <div
            key={item.id}
            onClick={() => handleToggle(item.id)}
            className={`touch-target-lg p-4 sm:p-5 rounded-3xl border-2 transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 shadow-sm select-none group ${
              isCompleted
                ? 'bg-emerald-50/80 border-emerald-400 text-emerald-950 shadow-emerald-500/5'
                : 'bg-white border-warm-border hover:border-amber-400 hover:shadow-warm-hover active:scale-[0.99]'
            }`}
          >
            <div className="flex items-center gap-4 flex-1">
              {/* Category Icon Container */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 shadow-sm ${theme.bg}`}>
                {theme.icon}
              </div>

              {/* Title & Regional Label */}
              <div>
                <div className="text-base sm:text-lg font-black leading-snug flex items-center gap-2">
                  <span className={isCompleted ? 'line-through text-stone-500 font-bold' : 'text-stone-900'}>
                    {item.title}
                  </span>
                  {isCompleted && (
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Done
                    </span>
                  )}
                </div>
                <div className="text-xs sm:text-sm text-stone-600 font-semibold mt-0.5">
                  {item.regionalTitle} • <span className="text-amber-800 font-bold">{item.scheduledTime}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Voice Prompt Button */}
              <button
                type="button"
                onClick={(e) => handleSpeakItem(e, item.voicePrompt)}
                className="w-11 h-11 rounded-2xl bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 flex items-center justify-center transition-colors border border-stone-200 shadow-sm"
                title="Hear reminder aloud"
                aria-label={`Listen to reminder for ${item.title}`}
              >
                <Volume2 className="w-5 h-5 text-stone-700" />
              </button>

              {/* Tactile Large Checkbox Button */}
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 shadow-sm ${
                  isCompleted
                    ? 'bg-emerald-600 text-white scale-105 shadow-emerald-500/20'
                    : 'bg-stone-100 border-2 border-stone-300 group-hover:border-emerald-500 text-transparent'
                }`}
              >
                <Check className={`w-7 h-7 stroke-[3.5] transition-opacity ${isCompleted ? 'opacity-100' : 'opacity-0'}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
