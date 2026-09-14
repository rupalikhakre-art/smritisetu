import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { StabilityGauge } from '../../components/caregiver/StabilityGauge';
import { MetricCard } from '../../components/caregiver/MetricCard';
import { TrendCharts } from '../../components/caregiver/TrendCharts';
import { storageRepo } from '../../services/storage/storageRepository';
import { syncService } from '../../services/sync/syncService';
import { CognitiveStabilityScore, DailyTelemetrySummary } from '../../types/telemetry';
import { BehavioralAlert } from '../../types/alerts';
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
} from 'lucide-react';

export const CaregiverOverviewPage: React.FC = () => {
  const [stability, setStability] = useState<CognitiveStabilityScore | null>(null);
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
        {/* Circular Stability Gauge */}
        <div className="lg:col-span-1">
          <StabilityGauge
            score={stability.overallScore}
            previousScore={stability.previousScore}
          />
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

      {/* Quick Caregiver Support Guide */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h3 className="font-bold text-stone-900 dark:text-stone-100 text-lg">Recommended Caregiver Routine For Today</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800/50">
            <div className="font-bold text-amber-900 dark:text-amber-300 mb-1">Morning Orientation</div>
            <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
              Verify Ananya Devi has taken her ginger tea. The voice guidance was played at 08:15 AM.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-900/20 border border-emerald-200/70 dark:border-emerald-800/50">
            <div className="font-bold text-emerald-900 dark:text-emerald-300 mb-1">Afternoon Hydration</div>
            <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
              Water hydration logged at 01:40 PM. Maintain flask at her favorite reading table.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-sky-50/60 dark:bg-sky-900/20 border border-sky-200/70 dark:border-sky-800/50">
            <div className="font-bold text-sky-900 dark:text-sky-300 mb-1">Evening Sundown Protocol</div>
            <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
              Turn on warm ambient lighting by 05:00 PM to counteract evening disorientation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
