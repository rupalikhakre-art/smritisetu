import React, { useState, useEffect } from 'react';
import { SundowningChart } from '../../components/caregiver/SundowningChart';
import { TrendCharts } from '../../components/caregiver/TrendCharts';
import { storageRepo } from '../../services/storage/storageRepository';
import { GameSession } from '../../types/game';
import { DailyTelemetrySummary, CognitiveStabilityScore } from '../../types/telemetry';
import { Calculator, Clock, HelpCircle, FileText, CheckCircle, HeartHandshake } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [summaries, setSummaries] = useState<DailyTelemetrySummary[]>([]);
  const [stability, setStability] = useState<CognitiveStabilityScore | null>(null);

  useEffect(() => {
    storageRepo.getGameSessions().then(setSessions);
    storageRepo.getDailySummaries().then(setSummaries);
    storageRepo.getCognitiveStabilityScore().then(setStability);
  }, []);

  return (
    <div className="space-y-6 animate-calm-fade-in">
      {/* Explainability Banner */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
          <Calculator className="w-4 h-4" />
          <span>Transparent Mathematical Formulation</span>
        </div>
        <h1 className="text-2xl font-black text-stone-900 dark:text-stone-100">
          Cognitive Stability Index Explainability
        </h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm mt-1 max-w-3xl leading-relaxed">
          Smriti Setu does not use opaque black-box AI for health assessments. The Cognitive Stability Score (0–100) is deterministically computed from four explainable interaction dimensions over a 7-day rolling window:
        </p>

        {/* Formula breakdown cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          <div className="bg-stone-50 dark:bg-stone-800 p-4 rounded-2xl border border-stone-200 dark:border-stone-700">
            <div className="text-xs font-bold text-amber-800 dark:text-amber-400">35% Weight</div>
            <div className="font-extrabold text-stone-900 dark:text-stone-100 text-lg mt-0.5">Accuracy</div>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Percentage of first-choice correct cultural card taps without assistance.
            </p>
            <div className="mt-2 text-xs font-mono font-bold text-stone-700 dark:text-stone-300 bg-white dark:bg-stone-900 p-1.5 rounded border border-stone-200 dark:border-stone-700">
              Score: {stability?.breakdown.accuracyScore ?? 86}/100
            </div>
          </div>

          <div className="bg-stone-50 dark:bg-stone-800 p-4 rounded-2xl border border-stone-200 dark:border-stone-700">
            <div className="text-xs font-bold text-sky-800 dark:text-sky-400">30% Weight</div>
            <div className="font-extrabold text-stone-900 dark:text-stone-100 text-lg mt-0.5">Speed Consistency</div>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Consistency around baseline response latency (optimal 2.2s - 4.5s).
            </p>
            <div className="mt-2 text-xs font-mono font-bold text-stone-700 dark:text-stone-300 bg-white dark:bg-stone-900 p-1.5 rounded border border-stone-200 dark:border-stone-700">
              Score: {stability?.breakdown.speedConsistencyScore ?? 80}/100
            </div>
          </div>

          <div className="bg-stone-50 dark:bg-stone-800 p-4 rounded-2xl border border-stone-200 dark:border-stone-700">
            <div className="text-xs font-bold text-purple-800 dark:text-purple-400">20% Weight</div>
            <div className="font-extrabold text-stone-900 dark:text-stone-100 text-lg mt-0.5">Hesitation Index</div>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Inverted frequency of prolonged pauses (&gt;4.5s) or option toggles.
            </p>
            <div className="mt-2 text-xs font-mono font-bold text-stone-700 dark:text-stone-300 bg-white dark:bg-stone-900 p-1.5 rounded border border-stone-200 dark:border-stone-700">
              Score: {stability?.breakdown.hesitationIndexScore ?? 82}/100
            </div>
          </div>

          <div className="bg-stone-50 dark:bg-stone-800 p-4 rounded-2xl border border-stone-200 dark:border-stone-700">
            <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400">15% Weight</div>
            <div className="font-extrabold text-stone-900 dark:text-stone-100 text-lg mt-0.5">Routine Adherence</div>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Confirmed completion of daily hydration, tea, and medication routines.
            </p>
            <div className="mt-2 text-xs font-mono font-bold text-stone-700 dark:text-stone-300 bg-white dark:bg-stone-900 p-1.5 rounded border border-stone-200 dark:border-stone-700">
              Score: {stability?.breakdown.routineAdherenceScore ?? 92}/100
            </div>
          </div>
        </div>
      </div>

      {/* Circadian Sundowning Analysis */}
      <SundowningChart />

      {/* 7-Day Trend Longitudinal View */}
      <TrendCharts summaries={summaries} />

      {/* RECENT GAME SESSIONS TELEMETRY LOG */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              Recent Smriti Xorani Interaction Sessions
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Detailed breakdown of rounds, latency, hesitation events, and adaptive assistance.
            </p>
          </div>
          <span className="text-xs font-bold text-stone-600 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 px-3 py-1.5 rounded-full border border-stone-200 dark:border-stone-700">
            {sessions.length} Recorded Sessions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400 text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-3">Session Date & Time</th>
                <th className="py-3 px-3">Exercise Type</th>
                <th className="py-3 px-3">Time of Day</th>
                <th className="py-3 px-3">DDA Level</th>
                <th className="py-3 px-3">Unassisted / Total</th>
                <th className="py-3 px-3">Avg Latency</th>
                <th className="py-3 px-3">Hesitations</th>
                <th className="py-3 px-3">Assisted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800 font-medium">
              {sessions.map((sess) => {
                const dateStr = new Date(sess.completedAt).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                const gameLabel = 
                  sess.gameType === 'smriti_xorani_pairs' ? 'Pair Memory (পাত-সংযোগ)' :
                  sess.gameType === 'smriti_xorani_rhythm' ? 'Bihu Rhythm (বিহু ছন্দ)' :
                  'Motif Match (চিনাক্তকৰণ)';

                const gameBadgeColor =
                  sess.gameType === 'smriti_xorani_pairs' ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700' :
                  sess.gameType === 'smriti_xorani_rhythm' ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-900 dark:text-purple-300 border-purple-300 dark:border-purple-700' :
                  'bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-700';

                return (
                  <tr key={sess.id} className="hover:bg-warm-card/60 dark:hover:bg-stone-800/60 transition-colors">
                    <td className="py-3 px-3 font-semibold text-stone-900 dark:text-stone-100">{dateStr}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${gameBadgeColor}`}>
                        {gameLabel}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        sess.timeOfDay === 'evening'
                          ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300'
                          : sess.timeOfDay === 'morning'
                          ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300'
                          : 'bg-sky-100 dark:bg-sky-900/40 text-sky-900 dark:text-sky-300'
                      }`}>
                        {sess.timeOfDay}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-stone-700 dark:text-stone-300">Level {sess.difficultyLevel}</td>
                    <td className="py-3 px-3 text-stone-800 dark:text-stone-200">
                      {sess.correctAnswers} / {sess.totalRounds}
                    </td>
                    <td className="py-3 px-3 text-stone-800 dark:text-stone-200 font-mono">
                      {(sess.averageResponseTimeMs / 1000).toFixed(1)}s
                    </td>
                    <td className="py-3 px-3 text-stone-700 dark:text-stone-300">
                      {sess.totalHesitations > 0 ? (
                        <span className="text-amber-800 dark:text-amber-400 font-bold">{sess.totalHesitations}</span>
                      ) : (
                        <span className="text-stone-400 dark:text-stone-600">0</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      {sess.assistedAnswers > 0 ? (
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                          {sess.assistedAnswers} round(s)
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400 text-xs font-semibold">None (Smooth)</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
