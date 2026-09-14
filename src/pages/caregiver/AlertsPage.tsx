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
  Sparkles,
  Lightbulb,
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
      <div className="py-12 text-center text-stone-500">
        Loading behavioral alerts...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-calm-fade-in">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-warm-border p-6 shadow-warm">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">
          <Bell className="w-4 h-4" />
          <span>Passive Interaction Monitoring</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
          Behavioral Drift & Sundowning Alerts
        </h1>
        <p className="text-stone-600 text-sm mt-1 max-w-3xl leading-relaxed">
          Smriti Setu passively compares morning and evening interaction metrics to identify fatigue patterns and routine variances. All notices use non-diagnostic observational terminology to guide gentle home support.
        </p>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-4">
        {alerts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-warm-border p-12 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-lg font-bold text-stone-900">No Active Alerts</h3>
            <p className="text-sm text-stone-500 max-w-md mx-auto">
              All recent interaction sessions and routine completions are aligned with baseline norms.
            </p>
          </div>
        ) : (
          alerts.map((alert) => {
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
                    ? 'bg-stone-50/80 border-stone-200 opacity-75'
                    : alert.severity === 'observation_needed'
                    ? 'bg-amber-50/40 border-amber-300'
                    : 'bg-white border-warm-border'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 ${
                      alert.resolved
                        ? 'bg-stone-200 text-stone-600'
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
                        <h2 className="text-lg sm:text-xl font-bold text-stone-900">
                          {alert.title}
                        </h2>
                        {alert.regionalTitle && (
                          <span className="text-xs font-semibold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                            {alert.regionalTitle}
                          </span>
                        )}
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          alert.resolved
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-200 text-amber-950'
                        }`}>
                          {alert.resolved ? 'Acknowledged' : 'Observation Needed'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Detected on {dateFormatted}</span>
                      </div>

                      <p className="text-stone-700 text-sm pt-2 leading-relaxed font-medium">
                        {alert.description}
                      </p>
                    </div>
                  </div>

                  {/* Acknowledge Button */}
                  {!alert.resolved && (
                    <button
                      onClick={() => handleResolve(alert.id)}
                      type="button"
                      className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold shrink-0 transition-colors shadow-sm"
                    >
                      Acknowledge & Mark Handled
                    </button>
                  )}
                </div>

                {/* Clinical Context & Caregiver Suggestions */}
                <div className="mt-5 pt-4 border-t border-stone-200/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-white p-3.5 rounded-xl border border-stone-200 space-y-1">
                    <span className="font-bold text-stone-800 flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-sky-600" />
                      Clinical Context (Non-Diagnostic)
                    </span>
                    <p className="text-stone-600 leading-relaxed">
                      {alert.clinicalExplanation}
                    </p>
                  </div>

                  <div className="bg-amber-50/80 p-3.5 rounded-xl border border-amber-200 space-y-1">
                    <span className="font-bold text-amber-900 flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-amber-700" />
                      Recommended Caregiver Action
                    </span>
                    <p className="text-stone-700 leading-relaxed">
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
      <div className="bg-white rounded-3xl border border-warm-border p-6 shadow-warm text-xs text-stone-600 space-y-2">
        <div className="flex items-center gap-2 text-stone-900 font-bold text-sm">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>Clinical Safety & Non-Alarmist Phrasing Standard</span>
        </div>
        <p className="leading-relaxed">
          Smriti Setu alerts are strictly observational interaction cues intended to guide supportive family caregiving (e.g. ambient lighting, hydration, scheduled tea breaks). They do not constitute an acute medical alert or psychiatric diagnostic assessment.
        </p>
      </div>
    </div>
  );
};
