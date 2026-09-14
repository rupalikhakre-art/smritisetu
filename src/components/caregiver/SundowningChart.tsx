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

export const SundowningChart: React.FC = () => {
  const timeOfDayData = [
    { period: 'Morning (08:00 - 11:30)', shortName: 'Morning', latency: 2.5, hesitationCount: 1, baselineRatio: 1.0 },
    { period: 'Afternoon (13:00 - 16:30)', shortName: 'Afternoon', latency: 2.7, hesitationCount: 1.5, baselineRatio: 1.08 },
    { period: 'Evening (17:30 - 20:30)', shortName: 'Evening (Sundown)', latency: 3.8, hesitationCount: 4.0, baselineRatio: 1.52 },
  ];

  return (
    <div className="bg-white rounded-3xl border border-warm-border p-6 shadow-warm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Sunset className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg sm:text-xl font-bold text-stone-900">
              Circadian / Sundowning Latency Analysis
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
            Average interaction response delay by time-of-day (Morning vs. Afternoon vs. Evening)
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
          <span>Evening Drift +52%</span>
        </span>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={timeOfDayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0ECE1" vertical={false} />
            <XAxis dataKey="shortName" stroke="#78716C" fontSize={12} tickLine={false} />
            <YAxis stroke="#78716C" fontSize={12} unit="s" domain={[0, 5]} tickLine={false} />
            <Tooltip
              formatter={(value: any) => [`${value} seconds`, 'Average Response Latency']}
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderRadius: '1rem',
                border: '1px solid #E8E3D9',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                fontSize: '12px',
                fontWeight: 600,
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
      <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 text-xs text-stone-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="font-bold text-stone-800 block">Observation Insight:</span>
          Interaction latency remains consistent from morning through afternoon, with expected late-day slowing.
        </div>
        <div className="text-amber-800 font-semibold shrink-0">
          Recommended care: Sunset ambient warm lighting
        </div>
      </div>
    </div>
  );
};
