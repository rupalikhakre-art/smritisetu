import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

interface StabilityGaugeProps {
  score: number;
  previousScore?: number;
}

export const StabilityGauge: React.FC<StabilityGaugeProps> = ({ score, previousScore }) => {
  const delta = previousScore !== undefined ? score - previousScore : 0;

  // Determine color based on score
  const getColorClass = (val: number) => {
    if (val >= 75) return { stroke: '#059669', bg: 'text-emerald-700 dark:text-emerald-400', badge: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300' };
    if (val >= 60) return { stroke: '#D97706', bg: 'text-amber-700 dark:text-amber-400', badge: 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300' };
    return { stroke: '#EA580C', bg: 'text-orange-700 dark:text-orange-400', badge: 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300' };
  };

  const colors = getColorClass(score);

  // SVG circular gauge geometry
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm flex flex-col items-center text-center">
      <div className="flex items-center justify-between w-full mb-3">
        <span className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
          Interaction Stability Metric
        </span>
        <div className="group relative">
          <Info className="w-4 h-4 text-stone-400 dark:text-stone-500 cursor-pointer hover:text-stone-600 dark:hover:text-stone-300" />
          <div className="absolute right-0 top-6 w-64 bg-stone-900 dark:bg-stone-700 text-white text-xs p-3 rounded-xl shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity z-50 text-left">
            Derived from 7-day rolling accuracy, latency consistency, hesitation rate, and daily routine completion.
          </div>
        </div>
      </div>

      {/* Circular SVG Gauge */}
      <div className="relative w-44 h-44 flex items-center justify-center my-2">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="#3D3732"
            strokeWidth="14"
            fill="transparent"
            className="hidden dark:block"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="#E7E5E4"
            strokeWidth="14"
            fill="transparent"
            className="block dark:hidden"
          />
          {/* Active progress arc */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke={colors.stroke}
            strokeWidth="14"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Score Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl sm:text-5xl font-black tracking-tight ${colors.bg}`}>
            {score}
          </span>
          <span className="text-stone-400 dark:text-stone-500 text-xs font-bold uppercase tracking-wider mt-0.5">
            out of 100
          </span>
        </div>
      </div>

      {/* Delta indicator */}
      <div className="mt-2 flex items-center gap-2">
        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${colors.badge}`}>
          {score >= 75 ? 'Optimal Interaction Stability' : score >= 60 ? 'Moderate Consistency' : 'Observation Recommended'}
        </span>
        {delta !== 0 && (
          <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            {delta > 0 ? `+${delta}% vs last week` : `${delta}% vs last week`}
          </span>
        )}
      </div>

      {/* Non-Diagnostic Standard Notice */}
      <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 text-[11px] text-stone-500 dark:text-stone-400 flex items-center gap-1.5 text-left">
        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-500 shrink-0" />
        <span>Non-diagnostic metric designed for routine caregiver assistance.</span>
      </div>
    </div>
  );
};
