/**
 * Anomaly Drift Engine — Personalized ML Behavioral Anomaly Detector
 * ──────────────────────────────────────────────────────────────────
 * Replaces the hardcoded 1.35-ratio threshold in behavioralDrift.ts with a
 * genuine ML-powered anomaly detector that builds each patient's personal
 * behavioral baseline from their longitudinal history (up to 14 days).
 *
 * Algorithm: Online Z-score Anomaly Detection with Welford's Online Algorithm
 * ────────────────────────────────────────────────────────────────────────────
 * - Uses Welford's single-pass online algorithm for numerically stable running
 *   mean and variance — no ML library required, runs in the browser.
 * - Anomaly threshold = personal_mean + (k × personal_std)
 *   where k = 1.5 (sensitive) before 10 days of data, 2.0 (robust) after.
 * - Falls back to fixed clinical thresholds if baseline is not yet established.
 * - Patient baseline persisted in IndexedDB → learns without cloud.
 */

import { GameSession } from '../../types/game';
import { RoutineCompletion } from '../../types/routine';
import { BehavioralAlert } from '../../types/alerts';
import { DailyTelemetrySummary } from '../../types/telemetry';
import { PatientBaseline, PatientBaselineMetrics, AnomalyScore } from '../../types/ai';
import { idb } from '../../services/storage/idb';
import type { AIModelStore } from '../../types/ai';

// ─── Constants ────────────────────────────────────────────────────────────────
const MIN_DAYS_FOR_PERSONALIZATION = 5;   // Require 5 days before using personal baseline
const K_SENSITIVE  = 1.5;                 // Tight threshold (< 10 days data)
const K_ROBUST     = 2.0;                 // Wider threshold (≥ 10 days data)
const FIXED_LATENCY_RATIO_THRESHOLD = 1.35; // Clinical fallback threshold (original)
const FIXED_HESITATION_THRESHOLD    = 4;    // Original fixed threshold

// ─── Welford's Online Algorithm (numerically stable running mean + variance) ──
interface WelfordState { n: number; mean: number; M2: number; }

function welfordUpdate(state: WelfordState, x: number): WelfordState {
  const n    = state.n + 1;
  const delta  = x - state.mean;
  const mean   = state.mean + delta / n;
  const delta2 = x - mean;
  const M2     = state.M2 + delta * delta2;
  return { n, mean, M2 };
}

function welfordVariance(state: WelfordState): number {
  return state.n < 2 ? 0 : state.M2 / (state.n - 1);
}

function welfordStd(state: WelfordState): number {
  return Math.sqrt(welfordVariance(state));
}

// ─── Baseline computation from historical summaries ───────────────────────────
export function computePatientBaseline(
  patientId: string,
  historicalSummaries: DailyTelemetrySummary[],
): PatientBaseline {
  if (historicalSummaries.length === 0) {
    return {
      patientId,
      metrics: {
        latencyRatioMean: 1.0, latencyRatioStd: 0.15,
        hesitationRateMean: 10, hesitationRateStd: 5,
        accuracyMean: 80,      accuracyStd: 10,
        routineCompletionMean: 70, routineCompletionStd: 15,
        baselineDays: 0,
        lastUpdated: new Date().toISOString(),
      },
      isEstablished: false,
    };
  }

  // Welford's algorithm over all historical days
  let latencyState:  WelfordState = { n: 0, mean: 0, M2: 0 };
  let hesState:      WelfordState = { n: 0, mean: 0, M2: 0 };
  let accState:      WelfordState = { n: 0, mean: 0, M2: 0 };
  let routineState:  WelfordState = { n: 0, mean: 0, M2: 0 };

  for (const summary of historicalSummaries) {
    if (summary.sundowningScore !== undefined) {
      latencyState  = welfordUpdate(latencyState,  summary.sundowningScore);
    }
    hesState      = welfordUpdate(hesState,      summary.hesitationCount);
    accState      = welfordUpdate(accState,      summary.accuracyPct);
    const routinePct = summary.routinesScheduled > 0
      ? (summary.routinesCompleted / summary.routinesScheduled) * 100
      : 100;
    routineState  = welfordUpdate(routineState,  routinePct);
  }

  const metrics: PatientBaselineMetrics = {
    latencyRatioMean:       latencyState.mean  || 1.0,
    latencyRatioStd:        Math.max(0.05, welfordStd(latencyState)),
    hesitationRateMean:     hesState.mean      || 10,
    hesitationRateStd:      Math.max(1, welfordStd(hesState)),
    accuracyMean:           accState.mean      || 80,
    accuracyStd:            Math.max(1, welfordStd(accState)),
    routineCompletionMean:  routineState.mean  || 70,
    routineCompletionStd:   Math.max(1, welfordStd(routineState)),
    baselineDays:           historicalSummaries.length,
    lastUpdated:            new Date().toISOString(),
  };

  return {
    patientId,
    metrics,
    isEstablished: historicalSummaries.length >= MIN_DAYS_FOR_PERSONALIZATION,
  };
}

// ─── Anomaly scoring ──────────────────────────────────────────────────────────
function computeZScore(observed: number, mean: number, std: number): number {
  if (std === 0) return 0;
  return (observed - mean) / std;
}

function isPersonalizedAnomaly(
  observed: number,
  mean: number,
  std: number,
  baselineDays: number,
  higherIsBad: boolean,
): AnomalyScore & { personalizedThreshold: number } {
  const k = baselineDays >= 10 ? K_ROBUST : K_SENSITIVE;
  const threshold = higherIsBad
    ? mean + k * std     // Anomaly if observed is ABOVE mean + k*std
    : mean - k * std;    // Anomaly if observed is BELOW mean - k*std
  const zScore   = computeZScore(observed, mean, std);
  const isAnomaly = higherIsBad ? observed > threshold : observed < threshold;

  return {
    feature: '',
    observed,
    personalizedThreshold: threshold,
    zScore,
    isAnomaly,
  };
}

// ─── Persistence ──────────────────────────────────────────────────────────────
async function loadBaseline(patientId: string): Promise<PatientBaseline | null> {
  try {
    const record = await idb.get<AIModelStore>('ai_model_state', `baseline_${patientId}`);
    if (record && record.type === 'patient_baseline') {
      return record.data as PatientBaseline;
    }
  } catch (_) { /* silent */ }
  return null;
}

export async function saveBaseline(baseline: PatientBaseline): Promise<void> {
  try {
    const record: AIModelStore = {
      id:        `baseline_${baseline.patientId}`,
      type:      'patient_baseline',
      data:      baseline,
      updatedAt: new Date().toISOString(),
    };
    await idb.put<AIModelStore>('ai_model_state', record);
  } catch (_) { /* silent */ }
}

// ─── Main Engine ──────────────────────────────────────────────────────────────
export class AnomalyDriftEngine {
  /**
   * Primary evaluation — returns BehavioralAlert[] with the same shape as the
   * original BehavioralDriftEngine so storageRepository.ts needs no changes.
   *
   * @param historicalSummaries  7–14 day DailyTelemetrySummary array for baseline
   */
  public static async evaluate(
    patientId: string,
    sessions: GameSession[],
    routineCompletions: RoutineCompletion[],
    historicalSummaries: DailyTelemetrySummary[] = [],
  ): Promise<BehavioralAlert[]> {
    const alerts: BehavioralAlert[] = [];

    // ── Load or compute patient baseline ────────────────────────────────────
    let baseline = await loadBaseline(patientId);
    if (!baseline || historicalSummaries.length > (baseline.metrics.baselineDays || 0)) {
      baseline = computePatientBaseline(patientId, historicalSummaries);
      // Async save — never blocks alert generation
      saveBaseline(baseline).catch(() => {});
    }

    const m = baseline.metrics;
    const isEstablished = baseline.isEstablished;

    // ── Rule 1: Sundowning / Circadian Drift (Personalized) ─────────────────
    const morningSessions  = sessions.filter(s => s.timeOfDay === 'morning');
    const eveningSessions  = sessions.filter(s => s.timeOfDay === 'evening');

    if (morningSessions.length > 0 && eveningSessions.length > 0) {
      const morningAvg = morningSessions.reduce((s, x) => s + x.averageResponseTimeMs, 0) / morningSessions.length;
      const eveningAvg = eveningSessions.reduce((s, x) => s + x.averageResponseTimeMs, 0) / eveningSessions.length;
      const latencyRatio = eveningAvg / (morningAvg || 1);

      let triggered    = false;
      let driftPct     = Math.round((latencyRatio - 1) * 100);
      let thresholdUsed = FIXED_LATENCY_RATIO_THRESHOLD;
      let baselineNote  = '';

      if (isEstablished) {
        const anomaly = isPersonalizedAnomaly(latencyRatio, m.latencyRatioMean, m.latencyRatioStd, m.baselineDays, true);
        triggered     = anomaly.isAnomaly;
        thresholdUsed = anomaly.personalizedThreshold;
        baselineNote  = ` (personal baseline: ${m.baselineDays} days, threshold: ${thresholdUsed.toFixed(2)}×)`;
        driftPct      = Math.round((latencyRatio - m.latencyRatioMean) * 100);
      } else {
        triggered = latencyRatio >= FIXED_LATENCY_RATIO_THRESHOLD;
      }

      if (triggered) {
        alerts.push({
          id:              `alert-sundown-${patientId}-${Date.now()}`,
          patientId,
          category:        'sundowning_drift',
          severity:        'observation_needed',
          title:           'Observed Evening Behavioral Change',
          regionalTitle:   'সন্ধ্যা সময়ৰ আচৰণ পৰিৱৰ্তন পৰ্যবেক্ষণ',
          description:     isEstablished
            ? `AI anomaly detector identified evening response time ${driftPct}% above this patient's personal ${m.baselineDays}-day baseline${baselineNote}. Evening avg: ${(eveningAvg/1000).toFixed(1)}s vs morning ${(morningAvg/1000).toFixed(1)}s.`
            : `Average interaction response time increased by ${driftPct}% during evening sessions (${(eveningAvg/1000).toFixed(1)}s vs morning ${(morningAvg/1000).toFixed(1)}s).`,
          clinicalExplanation: 'Late-day fatigue and natural circadian shifts often influence interaction latency in elderly individuals (sundowning pattern). This is an observational metric and not a diagnostic finding.',
          suggestedAction: 'Ensure warm, uniform room lighting before dusk. Check hydration, offer a familiar warm drink, and keep evening activities calming.',
          timestamp:       new Date().toISOString(),
          read:            false,
          resolved:        false,
        });
      }
    }

    // ── Rule 2: Hesitation Spike (Personalized) ───────────────────────────────
    const recentSession = sessions[sessions.length - 1];
    if (recentSession) {
      let triggered    = false;
      let description  = '';

      if (isEstablished) {
        const anomaly = isPersonalizedAnomaly(
          recentSession.totalHesitations,
          m.hesitationRateMean,
          m.hesitationRateStd,
          m.baselineDays,
          true,
        );
        triggered = anomaly.isAnomaly;
        description = triggered
          ? `AI anomaly detected: ${recentSession.totalHesitations} hesitations in last session — significantly above this patient's personal average of ${m.hesitationRateMean.toFixed(1)} ± ${m.hesitationRateStd.toFixed(1)} (${m.baselineDays}-day baseline).`
          : '';
      } else {
        triggered   = recentSession.totalHesitations >= FIXED_HESITATION_THRESHOLD;
        description = `Patient hesitated ${recentSession.totalHesitations} times during the latest Smriti Xorani session. Adaptive assistance was seamlessly provided.`;
      }

      if (triggered) {
        alerts.push({
          id:              `alert-hesitation-${patientId}-${Date.now()}`,
          patientId,
          category:        'hesitation_spike',
          severity:        'info',
          title:           'Increased Hesitation Pattern Observed',
          regionalTitle:   'দ্বিধাবোধৰ মাত্ৰা বৃদ্ধি পৰ্যবেক্ষণ',
          description,
          clinicalExplanation: 'Temporary hesitation can be triggered by eye strain, unfamiliarity with a motif, or mild cognitive fatigue.',
          suggestedAction: 'No immediate medical concern. Confirm that the patient is wearing reading spectacles if prescribed.',
          timestamp:       new Date(Date.now() - 3_600_000).toISOString(),
          read:            false,
          resolved:        false,
        });
      }
    }

    // ── Rule 3: Routine Adherence Anomaly (Personalized) ─────────────────────
    const uncompletedRoutines = routineCompletions.filter(r => !r.completed);
    const totalRoutines       = routineCompletions.length || 1;
    const completionPct       = ((totalRoutines - uncompletedRoutines.length) / totalRoutines) * 100;

    let triggered = false;
    let description = '';

    if (isEstablished) {
      const anomaly = isPersonalizedAnomaly(
        completionPct,
        m.routineCompletionMean,
        m.routineCompletionStd,
        m.baselineDays,
        false, // lower completion = bad
      );
      triggered   = anomaly.isAnomaly;
      description = triggered
        ? `AI detected routine adherence (${completionPct.toFixed(0)}%) is significantly below this patient's personal average of ${m.routineCompletionMean.toFixed(0)}% (${m.baselineDays}-day baseline). ${uncompletedRoutines.length} activities unconfirmed today.`
        : '';
    } else {
      triggered   = uncompletedRoutines.length >= 2;
      description = `${uncompletedRoutines.length} routine activities remain unconfirmed for today.`;
    }

    if (triggered) {
      alerts.push({
        id:              `alert-routine-${patientId}-${Date.now()}`,
        patientId,
        category:        'routine_lapse',
        severity:        'attention_recommended',
        title:           'Daily Routine Check Recommended',
        regionalTitle:   'দৈনন্দিন ৰুটিন পৰীক্ষাৰ পৰামৰ্শ',
        description,
        clinicalExplanation: 'Consistent daily routines reinforce emotional security and hydration stability.',
        suggestedAction: 'Call or visit Ananya Devi to gently prompt morning tea or afternoon hydration.',
        timestamp:       new Date(Date.now() - 7_200_000).toISOString(),
        read:            false,
        resolved:        false,
      });
    }

    return alerts;
  }

  /**
   * Synchronous fallback — identical to original BehavioralDriftEngine.
   * Used in contexts where async is not possible (e.g. test_engines.ts).
   */
  public static evaluateSync(
    patientId: string,
    sessions: GameSession[],
    routineCompletions: RoutineCompletion[],
  ): BehavioralAlert[] {
    const alerts: BehavioralAlert[] = [];

    const morningSessions = sessions.filter(s => s.timeOfDay === 'morning');
    const eveningSessions = sessions.filter(s => s.timeOfDay === 'evening');

    if (morningSessions.length > 0 && eveningSessions.length > 0) {
      const morningAvg = morningSessions.reduce((s, x) => s + x.averageResponseTimeMs, 0) / morningSessions.length;
      const eveningAvg = eveningSessions.reduce((s, x) => s + x.averageResponseTimeMs, 0) / eveningSessions.length;
      const ratio      = eveningAvg / (morningAvg || 1);
      if (ratio >= FIXED_LATENCY_RATIO_THRESHOLD) {
        const driftPct = Math.round((ratio - 1) * 100);
        alerts.push({
          id: `alert-sundown-${patientId}-${Date.now()}`, patientId,
          category: 'sundowning_drift', severity: 'observation_needed',
          title: 'Observed Evening Behavioral Change',
          regionalTitle: 'সন্ধ্যা সময়ৰ আচৰণ পৰিৱৰ্তন পৰ্যবেক্ষণ',
          description: `Average response time increased by ${driftPct}% during evening sessions.`,
          clinicalExplanation: 'Late-day fatigue and circadian shifts influence interaction latency (sundowning pattern). Observational metric only.',
          suggestedAction: 'Ensure warm lighting before dusk. Offer a familiar warm drink and calming activities.',
          timestamp: new Date().toISOString(), read: false, resolved: false,
        });
      }
    }

    const recentSession = sessions[sessions.length - 1];
    if (recentSession && recentSession.totalHesitations >= FIXED_HESITATION_THRESHOLD) {
      alerts.push({
        id: `alert-hesitation-${patientId}-${Date.now()}`, patientId,
        category: 'hesitation_spike', severity: 'info',
        title: 'Increased Hesitation Pattern Observed',
        regionalTitle: 'দ্বিধাবোধৰ মাত্ৰা বৃদ্ধি পৰ্যবেক্ষণ',
        description: `Patient hesitated ${recentSession.totalHesitations} times in the latest session.`,
        clinicalExplanation: 'Hesitation can be triggered by eye strain, motif unfamiliarity, or mild cognitive fatigue.',
        suggestedAction: 'No immediate concern. Confirm reading spectacles if prescribed.',
        timestamp: new Date(Date.now() - 3_600_000).toISOString(), read: false, resolved: false,
      });
    }

    const uncompleted = routineCompletions.filter(r => !r.completed);
    if (uncompleted.length >= 2) {
      alerts.push({
        id: `alert-routine-${patientId}-${Date.now()}`, patientId,
        category: 'routine_lapse', severity: 'attention_recommended',
        title: 'Daily Routine Check Recommended',
        regionalTitle: 'দৈনন্দিন ৰুটিন পৰীক্ষাৰ পৰামৰ্শ',
        description: `${uncompleted.length} routine activities remain unconfirmed for today.`,
        clinicalExplanation: 'Consistent daily routines reinforce emotional security and hydration stability.',
        suggestedAction: 'Call or visit Ananya Devi to gently prompt morning tea or afternoon hydration.',
        timestamp: new Date(Date.now() - 7_200_000).toISOString(), read: false, resolved: false,
      });
    }

    return alerts;
  }
}
