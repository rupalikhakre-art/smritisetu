import React from 'react';
import { Sun, CloudSun, Wind } from 'lucide-react';

export const WeatherPill: React.FC = () => {
  return (
    <div className="flex items-center gap-2 bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200/80 dark:border-amber-800/50 px-3.5 py-1.5 rounded-full text-xs sm:text-sm text-stone-700 dark:text-stone-300 shadow-sm">
      <CloudSun className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
      <span className="font-semibold text-stone-800 dark:text-stone-200">Guwahati 27°C</span>
      <span className="text-stone-400 dark:text-stone-500">•</span>
      <span className="flex items-center gap-1 text-stone-600 dark:text-stone-400">
        <Wind className="w-3.5 h-3.5 text-stone-500 dark:text-stone-500" />
        <span>Calm breeze along Brahmaputra</span>
      </span>
    </div>
  );
};
