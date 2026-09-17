import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
  AreaChart,
} from 'recharts';
import { DailyTelemetrySummary } from '../../types/telemetry';
import { useTheme } from '../../contexts/ThemeContext';

interface TrendChartsProps {
  summaries: DailyTelemetrySummary[];
}

export const TrendCharts: React.FC<TrendChartsProps> = ({ summaries }) => {
  const { isDark } = useTheme();

  // Format dates for chart labels (e.g. "Mon 08", "Tue 09")
  const chartData = summaries.map(s => {
    const parts = s.date.split('-');
    const day = parts[2] || s.date;
    return {
      name: `Day ${day}`,
      date: s.date,
      stability: s.stabilityScore,
      accuracy: s.accuracyPct,
      responseTime: s.avgResponseTimeSec,
      routines: Math.round((s.routinesCompleted / (s.routinesScheduled || 5)) * 100),
    };
  });

  const axisColor = isDark ? '#78716C' : '#78716C';
  const gridColor = isDark ? '#3D3732' : '#F0ECE1';
  const tooltipBg = isDark ? '#292524' : '#FFFFFF';
  const tooltipBorder = isDark ? '#44403C' : '#E8E3D9';
  const tooltipText = isDark ? '#F5F0E8' : '#1C1917';

  return (
    <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
            7-Day Cognitive Stability & Accuracy Trend
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
            Rolling longitudinal view of interaction smoothness and memory retention
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
            <span className="w-3 h-3 rounded-full bg-amber-600" />
            Stability Index (0-100)
          </span>
          <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
            <span className="w-3 h-3 rounded-full bg-emerald-600" />
            Accuracy %
          </span>
        </div>
      </div>

      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="stabilityGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D97706" stopOpacity={isDark ? 0.35 : 0.25} />
                <stop offset="95%" stopColor="#D97706" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="accuracyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={isDark ? 0.3 : 0.2} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="name" stroke={axisColor} fontSize={12} tickLine={false} />
            <YAxis stroke={axisColor} fontSize={12} domain={[50, 100]} tickLine={false} />
            <Tooltip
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
            <Area
              type="monotone"
              dataKey="stability"
              name="Stability Score"
              stroke="#D97706"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#stabilityGrad)"
            />
            <Area
              type="monotone"
              dataKey="accuracy"
              name="Accuracy (%)"
              stroke="#059669"
              strokeWidth={2}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#accuracyGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
