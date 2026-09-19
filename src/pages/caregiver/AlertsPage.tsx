import React, { useState, useEffect } from 'react';
import { storageRepo } from '../../services/storage/storageRepository';
import { BehavioralAlert } from '../../types/alerts';
import {
  Bell,
  AlertTriangle,
  Info,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Lightbulb,
  MapPin,
  Navigation,
  PhoneCall,
} from 'lucide-react';

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<BehavioralAlert[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAlerts = async () => {
    try {
      const data = await storageRepo.getAlerts();
      setAlerts(data);
    } catch (e) {
      console.warn('Error loading alerts:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleResolve = async (id: string) => {
    await storageRepo.resolveAlert(id);
    await loadAlerts();
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-stone-500 dark:text-stone-400">
        Loading behavioral alerts...
      </div>
    );
  }

  // Separate lost-mode alerts so they always appear at the top
  const lostAlerts  = alerts.filter(a => a.category === 'patient_lost' && !a.resolved);
  const otherAlerts = alerts.filter(a => a.category !== 'patient_lost');

  return (
    <div className="space-y-6 animate-calm-fade-in">
      {/* Header */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider mb-1">
          <Bell className="w-4 h-4" />
          <span>Passive Interaction Monitoring</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100">
          Behavioral Drift &amp; Sundowning Alerts
        </h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm mt-1 max-w-3xl leading-relaxed">
          Smriti Setu passively compares morning and evening interaction metrics to identify fatigue patterns and routine variances. All notices use non-diagnostic observational terminology to guide gentle home support.
        </p>
      </div>

      {/* ── LOST MODE CRITICAL ALERTS (pinned at top) ──────────────────────── */}
      {lostAlerts.map(alert => (
        <div
          key={alert.id}
          className="rounded-3xl border-2 border-red-500 dark:border-red-600 bg-red-50 dark:bg-red-900/20 shadow-lg overflow-hidden"
        >
          {/* Red header strip */}
          <div className="bg-red-600 px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xs font-bold text-red-200 uppercase tracking-wider">
                  🚨 Critical — Lost Mode Activated
                </div>
                <h2 className="text-lg sm:text-xl font-black text-white">{alert.title}</h2>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-black bg-white text-red-700 shrink-0 animate-pulse">
              ACTIVE
            </span>
          </div>

          <div className="p-6 space-y-4">
            {/* Timestamp + regional title */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-stone-400 font-medium">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {new Date(alert.timestamp).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </span>
              {alert.regionalTitle && (
                <span className="text-red-700 dark:text-red-400 font-semibold bg-red-100 dark:bg-red-900/40 px-2 py-0.5 rounded">
                  {alert.regionalTitle}
                </span>
              )}
            </div>

            <p className="text-stone-800 dark:text-stone-200 text-sm font-medium leading-relaxed">
              {alert.description}
            </p>

            {/* GPS Maps link */}
            {alert.location && (
              <a
                href={alert.location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 bg-white dark:bg-stone-800 border-2 border-sky-300 dark:border-sky-700 rounded-2xl px-4 py-3 hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-colors group"
              >
                <Navigation className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
                <div>
                  <div className="font-bold text-sky-900 dark:text-sky-200 text-sm">
                    Open Live Location in Google Maps
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 font-mono mt-0.5">
                    {alert.location.latitude.toFixed(5)}, {alert.location.longitude.toFixed(5)} (±{alert.location.accuracy}m)
                  </div>
                </div>
                <span className="ml-auto text-xs font-bold text-sky-600 dark:text-sky-400 group-hover:underline shrink-0">
                  Open ↗
                </span>
              </a>
            )}

            {/* Emergency call + acknowledge */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href="tel:+919435012345"
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm transition-colors shadow-sm"
              >
                <PhoneCall className="w-4 h-4" />
                Call Bikram (+91 94350 12345)
              </a>
              <button
                type="button"
                onClick={() => handleResolve(alert.id)}
                className="flex-1 px-4 py-3 rounded-2xl border-2 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 font-bold text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                Mark as Handled
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Alerts Feed */}
      <div className="space-y-4">
        {otherAlerts.length === 0 && lostAlerts.length === 0 ? (
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-12 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">No Active Alerts</h3>
            <p className="text-sm text-stone-500 dark:text-stone-400 max-w-md mx-auto">
              All recent interaction sessions and routine completions are aligned with baseline norms.
            </p>
          </div>
        ) : (
          otherAlerts.map((alert) => {
            const dateFormatted = new Date(alert.timestamp).toLocaleString('en-IN', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={alert.id}
                className={`rounded-3xl border-2 p-6 shadow-warm transition-all ${
                  alert.resolved
                    ? 'bg-stone-50/80 dark:bg-stone-900/50 border-stone-200 dark:border-stone-800 opacity-75'
                    : alert.severity === 'observation_needed'
                    ? 'bg-amber-50/40 dark:bg-amber-900/10 border-amber-300 dark:border-amber-700'
                    : 'bg-white dark:bg-stone-900 border-warm-border dark:border-stone-800'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 ${
                      alert.resolved
                        ? 'bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-400'
                        : alert.severity === 'observation_needed'
                        ? 'bg-amber-500 text-white'
                        : 'bg-sky-500 text-white'
                    }`}>
                      {alert.resolved ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : (
                        <AlertTriangle className="w-6 h-6" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
                          {alert.title}
                        </h2>
                        {alert.regionalTitle && (
                          <span className="text-xs font-semibold text-amber-800 dark:text-amber-400 bg-amber-100/70 dark:bg-amber-900/40 px-2 py-0.5 rounded">
                            {alert.regionalTitle}
                          </span>
                        )}
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          alert.resolved
                            ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                            : 'bg-amber-200 dark:bg-amber-900/60 text-amber-950 dark:text-amber-300'
                        }`}>
                          {alert.resolved ? 'Acknowledged' : 'Observation Needed'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Detected on {dateFormatted}</span>
                      </div>

                      <p className="text-stone-700 dark:text-stone-300 text-sm pt-2 leading-relaxed font-medium">
                        {alert.description}
                      </p>
                    </div>
                  </div>

                  {/* Acknowledge Button */}
                  {!alert.resolved && (
                    <button
                      onClick={() => handleResolve(alert.id)}
                      type="button"
                      className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-700 hover:bg-stone-800 dark:hover:bg-stone-600 text-white text-xs font-bold shrink-0 transition-colors shadow-sm"
                    >
                      Acknowledge &amp; Mark Handled
                    </button>
                  )}
                </div>

                {/* Clinical Context & Caregiver Suggestions */}
                <div className="mt-5 pt-4 border-t border-stone-200/80 dark:border-stone-800 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-white dark:bg-stone-800 p-3.5 rounded-xl border border-stone-200 dark:border-stone-700 space-y-1">
                    <span className="font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      Clinical Context (Non-Diagnostic)
                    </span>
                    <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                      {alert.clinicalExplanation}
                    </p>
                  </div>

                  <div className="bg-amber-50/80 dark:bg-amber-900/20 p-3.5 rounded-xl border border-amber-200 dark:border-amber-800/50 space-y-1">
                    <span className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                      Recommended Caregiver Action
                    </span>
                    <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                      {alert.suggestedAction}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Ethical Safety Standard Box */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-6 shadow-warm text-xs text-stone-600 dark:text-stone-400 space-y-2">
        <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-bold text-sm">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span>Clinical Safety &amp; Non-Alarmist Phrasing Standard</span>
        </div>
        <p className="leading-relaxed">
          Smriti Setu alerts are strictly observational interaction cues intended to guide supportive family caregiving (e.g. ambient lighting, hydration, scheduled tea breaks). They do not constitute an acute medical alert or psychiatric diagnostic assessment.
        </p>
      </div>
    </div>
  );
};
