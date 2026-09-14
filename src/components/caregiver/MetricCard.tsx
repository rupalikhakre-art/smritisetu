import React from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtext: string;
  icon: LucideIcon;
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    label: string;
    isPositive?: boolean;
  };
  weightLabel?: string;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  trend,
  weightLabel,
  className = '',
}) => {
  return (
    <div className={`bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-5 shadow-warm flex flex-col justify-between ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">{title}</span>
            {weightLabel && (
              <span className="text-[10px] font-semibold bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 px-1.5 py-0.5 rounded">
                {weightLabel}
              </span>
            )}
          </div>
          <div className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100 tracking-tight">
            {value}
          </div>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-warm-card dark:bg-stone-800 border border-warm-border dark:border-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300 shrink-0">
          <Icon className="w-6 h-6 text-amber-700 dark:text-amber-400" />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs">
        <span className="text-stone-500 dark:text-stone-400 font-medium">{subtext}</span>

        {trend && (
          <div className={`flex items-center gap-0.5 font-bold ${
            trend.isPositive !== false ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
          }`}>
            {trend.direction === 'up' && <ArrowUpRight className="w-3.5 h-3.5" />}
            {trend.direction === 'down' && <ArrowDownRight className="w-3.5 h-3.5" />}
            {trend.direction === 'neutral' && <Minus className="w-3.5 h-3.5" />}
            <span>{trend.label}</span>
          </div>
        )}
      </div>
    </div>
  );
};
