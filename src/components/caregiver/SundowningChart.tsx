import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Sunset, Sun, Moon, AlertTriangle } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

export const SundowningChart: React.FC = () => {
  const { isDark } = useTheme();
  const gridColor = isDark ? '#3D3732' : '#F0ECE1';
  const axisColor = isDark ? '#78716C' : '#78716C';
  const tooltipBg = isDark ? '#292524' : '#FFFFFF';
  const tooltipBorder = isDark ? '#44403C' : '#E8E3D9';
  const tooltipText = isDark ? '#F5F0E8' : '#1C1917';
  const timeOfDayData = [
    { period: 'Morning (08:00 - 11:30)', shortName: 'Morning', latency: 2.5, hesitationCount: 1, baselineRatio: 1.0 },
    { period: 'Afternoon (13:00 - 16:30)', shortName: 'Afternoon', latency: 2.7, hesitationCount: 1.5, baselineRatio: 1.08 },
    { period: 'Evening (17:30 - 20:30)', shortName: 'Evening (Sundown)', latency: 3.8, hesitationCount: 4.0, baselineRatio: 1.52 },
  ];

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Sunset className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
              Circadian / Sundowning Latency Analysis
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5">
            Average interaction response delay by time-of-day (Morning vs. Afternoon vs. Evening)
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 text-xs font-bold border border-amber-300 dark:border-amber-700">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
          <span>Evening Drift +52%</span>
        </span>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={timeOfDayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="shortName" stroke={axisColor} fontSize={12} tickLine={false} />
            <YAxis stroke={axisColor} fontSize={12} unit="s" domain={[0, 5]} tickLine={false} />
            <Tooltip
              formatter={(value: any) => [`${value} seconds`, 'Average Response Latency']}
              contentStyle={{
                backgroundColor: tooltipBg,
                borderRadius: '1rem',
                border: `1px solid ${tooltipBorder}`,
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                fontSize: '12px',
                fontWeight: 600,
                color: tooltipText,
              }}
            />
            <Bar dataKey="latency" name="Response Time" radius={[8, 8, 0, 0]}>
              {timeOfDayData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index === 2 ? '#D97706' : index === 1 ? '#0284C7' : '#059669'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Clinical interpretation pill */}
      <div className="bg-stone-50 dark:bg-stone-800 rounded-2xl p-4 border border-stone-200 dark:border-stone-700 text-xs text-stone-600 dark:text-stone-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="font-bold text-stone-800 dark:text-stone-200 block">Observation Insight:</span>
          Interaction latency remains consistent from morning through afternoon, with expected late-day slowing.
        </div>
        <div className="text-amber-800 dark:text-amber-400 font-semibold shrink-0">
          Recommended care: Sunset ambient warm lighting
        </div>
      </div>
    </div>
  );
};
