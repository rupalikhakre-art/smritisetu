import React from 'react';
import { Sun, CloudSun, Wind } from 'lucide-react';

export const WeatherPill: React.FC = () => {
  return (
    <div className="flex items-center gap-2 bg-amber-50/80 border border-amber-200/80 px-3.5 py-1.5 rounded-full text-xs sm:text-sm text-stone-700 shadow-sm">
      <CloudSun className="w-4 h-4 text-amber-600 shrink-0" />
      <span className="font-semibold text-stone-800">Guwahati 27°C</span>
      <span className="text-stone-400">•</span>
      <span className="flex items-center gap-1 text-stone-600">
        <Wind className="w-3.5 h-3.5 text-stone-500" />
        <span>Calm breeze along Brahmaputra</span>
      </span>
    </div>
  );
};
