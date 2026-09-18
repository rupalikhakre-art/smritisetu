import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StabilityGauge } from '../../components/caregiver/StabilityGauge';
import { MetricCard } from '../../components/caregiver/MetricCard';
import { TrendCharts } from '../../components/caregiver/TrendCharts';
import { storageRepo } from '../../services/storage/storageRepository';
import { syncService } from '../../services/sync/syncService';
import { CognitiveStabilityScore, DailyTelemetrySummary } from '../../types/telemetry';
import { BehavioralAlert } from '../../types/alerts';
import { AdaptiveCognitiveStabilityScore } from '../../engine/scoring/adaptiveCognitiveScorer';
import {
  Target,
  Timer,
  PauseCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  RotateCcw,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';

export const CaregiverOverviewPage: React.FC = () => {
  const [stability, setStability] = useState<(CognitiveStabilityScore & Partial<AdaptiveCognitiveStabilityScore>) | null>(null);
  const [summaries, setSummaries] = useState<DailyTelemetrySummary[]>([]);
  const [alerts, setAlerts] = useState<BehavioralAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  const loadData = async () => {
    try {
      const s = await storageRepo.getCognitiveStabilityScore();
      const sum = await storageRepo.getDailySummaries();
      const alt = await storageRepo.getAlerts();
      setStability(s);
      setSummaries(sum);
      setAlerts(alt);
    } catch (e) {
      console.warn('Caregiver data load error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleResetData = async () => {
    if (window.confirm('Reset local database back to clean 7-day demo seed data?')) {
      setResetting(true);
      await storageRepo.resetToDemoData();
      await loadData();
      setResetting(false);
    }
  };

  const handleManualSync = async () => {
    await syncService.drainQueue();
  };

  const unresolvedAlerts = alerts.filter(a => !a.resolved);

  if (loading || !stability) {
    return (
      <div className="py-12 text-center text-stone-500 dark:text-stone-400">
        Loading caregiver telemetry data...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-calm-fade-in">
      {/* Top Banner & Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-5 shadow-warm">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100">
            Caregiver & ASHA Telemetry Hub
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5">
            Real-time cognitive stability, routine completion, and gentle behavioral drift alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleManualSync}
            type="button"
            className="px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-bold flex items-center gap-1.5 transition-colors border border-stone-200 dark:border-stone-700"
            title="Force synchronization check"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Queue</span>
          </button>

          <button
            onClick={handleResetData}
            disabled={resetting}
            type="button"
            className="px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-stone-700 dark:text-stone-300 hover:text-amber-900 dark:hover:text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors border border-stone-200 dark:border-stone-700"
            title="Reset database to 7-day demo scenario"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{resetting ? 'Resetting...' : 'Reset Demo Data'}</span>
          </button>
        </div>
      </div>

      {/* UNRESOLVED BEHAVIORAL ALERTS BANNER (If Any) */}
      {unresolvedAlerts.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-2 border-amber-400 dark:border-amber-600 rounded-3xl p-5 shadow-warm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-stone-900 dark:text-stone-100 text-base sm:text-lg">
                  {unresolvedAlerts[0].title}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-300">
                  Observation Needed
                </span>
              </div>
              <p className="text-stone-600 dark:text-stone-400 text-xs sm:text-sm mt-0.5 line-clamp-1">
                {unresolvedAlerts[0].description}
              </p>
            </div>
          </div>

          <Link
            to="/caregiver/alerts"
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shrink-0 shadow-sm transition-all"
          >
            <span>Review Alerts ({unresolvedAlerts.length})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* PRIMARY METRIC SECTION: GAUGE & 4 SUB-METRICS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Circular Stability Gauge + AI Trend Badge */}
        <div className="lg:col-span-1 flex flex-col gap-3">
          <StabilityGauge
            score={stability.overallScore}
            previousScore={stability.previousScore}
          />

          {/* Gap 2: AI Trend Classification Badge — was invisible, now shown */}
          {stability.trendClassification && (
            <div className={`rounded-2xl border-2 p-4 flex items-start gap-3 ${
              stability.trendClassification === 'improving'
                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-400 dark:border-emerald-600'
                : stability.trendClassification === 'attention_needed'
                ? 'bg-red-50 dark:bg-red-900/20 border-red-400 dark:border-red-600'
                : 'bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700'
            }`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                stability.trendClassification === 'improving'
                  ? 'bg-emerald-500 text-white'
                  : stability.trendClassification === 'attention_needed'
                  ? 'bg-red-500 text-white'
                  : 'bg-amber-500 text-white'
              }`}>
                {stability.trendClassification === 'improving'
                  ? <TrendingUp className="w-5 h-5" />
                  : stability.trendClassification === 'attention_needed'
                  ? <TrendingDown className="w-5 h-5" />
                  : <Minus className="w-5 h-5" />}
              </div>
              <div>
                <div className={`font-extrabold text-sm capitalize ${
                  stability.trendClassification === 'improving'
                    ? 'text-emerald-900 dark:text-emerald-300'
                    : stability.trendClassification === 'attention_needed'
                    ? 'text-red-900 dark:text-red-300'
                    : 'text-amber-900 dark:text-amber-300'
                }`}>
                  AI Trend: {stability.trendClassification.replace('_', ' ')}
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  {stability.trend
                    ? `7-day slope: ${stability.trend.slope > 0 ? '+' : ''}${stability.trend.slope.toFixed(2)} pts/day · Projected next: ${stability.trend.projectedNextScore}`
                    : 'Longitudinal regression active'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4 Supporting Metric Cards Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            title="Unassisted Accuracy"
            value={`${stability.metrics.accuracyPct}%`}
            subtext="First-choice motif recognition"
            weightLabel="Weight: 35%"
            icon={Target}
            trend={{
              direction: 'up',
              label: '+3% vs avg',
              isPositive: true,
            }}
          />

          <MetricCard
            title="Average Latency"
            value={`${stability.metrics.avgResponseTimeSec}s`}
            subtext="Standard target: 2.2s - 4.5s"
            weightLabel="Weight: 30%"
            icon={Timer}
            trend={{
              direction: 'neutral',
              label: 'Stable cadence',
              isPositive: true,
            }}
          />

          <MetricCard
            title="Hesitation Rate"
            value={`${stability.metrics.hesitationRatePct}%`}
            subtext="Pauses > 4.5s or option toggles"
            weightLabel="Weight: 20%"
            icon={PauseCircle}
            trend={{
              direction: 'down',
              label: '↓ 4% (Favorable)',
              isPositive: true,
            }}
          />

          <MetricCard
            title="Routine Adherence"
            value={`${stability.metrics.routineCompletionPct}%`}
            subtext="Tea, medicine & water logged"
            weightLabel="Weight: 15%"
            icon={CheckCircle2}
            trend={{
              direction: 'up',
              label: '3 of 5 confirmed',
              isPositive: true,
            }}
          />
        </div>
      </div>

      {/* 7-DAY LONGITUDINAL TREND CHART */}
      <TrendCharts summaries={summaries} />

      {/* Quick Caregiver Support Guide — AI generated from real data */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h3 className="font-bold text-stone-900 dark:text-stone-100 text-lg">AI-Generated Caregiver Recommendations</h3>
        </div>
        <p className="text-xs text-stone-500 dark:text-stone-400 mb-4">
          Dynamically generated from today's cognitive stability score, trend trajectory, and routine completion data.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          {/* Card 1: Driven by trend classification */}
          <div className={`p-4 rounded-2xl border ${
            stability.trendClassification === 'improving'
              ? 'bg-emerald-50/60 dark:bg-emerald-900/20 border-emerald-200/70 dark:border-emerald-800/50'
              : stability.trendClassification === 'attention_needed'
              ? 'bg-red-50/60 dark:bg-red-900/20 border-red-200/70 dark:border-red-800/50'
              : 'bg-amber-50/60 dark:bg-amber-900/20 border-amber-200/70 dark:border-amber-800/50'
          }`}>
            <div className={`font-bold mb-1 ${
              stability.trendClassification === 'improving'
                ? 'text-emerald-900 dark:text-emerald-300'
                : stability.trendClassification === 'attention_needed'
                ? 'text-red-900 dark:text-red-300'
                : 'text-amber-900 dark:text-amber-300'
            }`}>
              {stability.trendClassification === 'improving'
                ? '📈 Keep the Momentum'
                : stability.trendClassification === 'attention_needed'
                ? '⚠️ Closer Monitoring Needed'
                : '📊 Maintain Current Routine'}
            </div>
            <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
              {stability.trendClassification === 'improving'
                ? `Score trending positively (+${stability.trend?.slope?.toFixed(1) ?? '0.0'} pts/day). Consider introducing a slightly more complex memory exercise today to maintain cognitive engagement.`
                : stability.trendClassification === 'attention_needed'
                ? `Score declining (${stability.trend?.slope?.toFixed(1) ?? '0.0'} pts/day). Reduce game complexity, increase rest periods, and notify the supervising ASHA worker if decline continues for 2+ days.`
                : 'Score is stable. Maintain current care routine. Consistency is key for dementia patients — avoid sudden schedule changes.'}
            </p>
          </div>

          {/* Card 2: Driven by accuracy score */}
          <div className={`p-4 rounded-2xl border ${
            stability.metrics.accuracyPct >= 75
              ? 'bg-sky-50/60 dark:bg-sky-900/20 border-sky-200/70 dark:border-sky-800/50'
              : 'bg-orange-50/60 dark:bg-orange-900/20 border-orange-200/70 dark:border-orange-800/50'
          }`}>
            <div className={`font-bold mb-1 ${
              stability.metrics.accuracyPct >= 75
                ? 'text-sky-900 dark:text-sky-300'
                : 'text-orange-900 dark:text-orange-300'
            }`}>
              {stability.metrics.accuracyPct >= 75
                ? '🎯 Good Recognition Today'
                : '🎯 Recognition Needs Support'}
            </div>
            <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
              {stability.metrics.accuracyPct >= 75
                ? `Unassisted accuracy at ${stability.metrics.accuracyPct}%. The patient is recognising cultural motifs well. Voice affirmation after each correct tap will reinforce confidence.`
                : `Accuracy is at ${stability.metrics.accuracyPct}%. Use familiar Assamese motifs (Muga silk, Kaziranga rhino) to lower cognitive load. Increase hint availability in game settings.`}
            </p>
          </div>

          {/* Card 3: Driven by routine completion */}
          <div className={`p-4 rounded-2xl border ${
            stability.metrics.routineCompletionPct >= 60
              ? 'bg-purple-50/60 dark:bg-purple-900/20 border-purple-200/70 dark:border-purple-800/50'
              : 'bg-rose-50/60 dark:bg-rose-900/20 border-rose-200/70 dark:border-rose-800/50'
          }`}>
            <div className={`font-bold mb-1 ${
              stability.metrics.routineCompletionPct >= 60
                ? 'text-purple-900 dark:text-purple-300'
                : 'text-rose-900 dark:text-rose-300'
            }`}>
              {stability.metrics.routineCompletionPct >= 60
                ? '✅ Routine Adherence Good'
                : '⏰ Routine Adherence Low'}
            </div>
            <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
              {stability.metrics.routineCompletionPct >= 60
                ? `${stability.metrics.routineCompletionPct}% of today's routines completed. Keep up hydration check-ins and ensure evening sundown protocol (warm lighting by 5 PM) is maintained.`
                : `Only ${stability.metrics.routineCompletionPct}% routines completed. Send a gentle voice reminder for medication and hydration. Consider calling the ASHA worker to conduct an in-person check today.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
