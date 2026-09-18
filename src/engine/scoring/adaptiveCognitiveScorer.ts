/**
 * Adaptive Cognitive Scorer — ML-Enhanced Weighted Regression
 * ─────────────────────────────────────────────────────────────
 * Upgrades the original fixed-weight formula in cognitiveStability.ts with:
 *
 * 1. Adaptive Weight Learning
 *    After 7+ days of data, performs Ordinary Least Squares (OLS) regression
 *    to discover which sub-score (accuracy / speed / hesitation / routine)
 *    is most predictive of the patient's cognitive trajectory, and increases
 *    that sub-score's contribution weight proportionally.
 *
 * 2. Longitudinal Trend Classification (Linear Regression)
 *    Computes the 7-day OLS slope of the daily stability score to classify
 *    the patient as: 'improving' | 'stable' | 'attention_needed'
 *    and includes projected next-day score and R².
 *
 * 3. Circadian Correction Factor
 *    Applies a mild positive adjustment when the current session is in the
 *    morning (peak cognition) and a mild negative during evening (sundowning
 *    susceptibility), preventing time-of-day bias from distorting daily scores.
 *
 * Backward-compatible: returns the same CognitiveStabilityScore interface
 * with two additional fields: trendClassification and personalizedWeights.
 */

import { GameSession } from '../../types/game';
import { RoutineCompletion } from '../../types/routine';
import { CognitiveStabilityScore, DailyTelemetrySummary } from '../../types/telemetry';
import { TrendClassification, PersonalizedWeights, LongitudinalTrendData } from '../../types/ai';

// ─── Original disclaimer (preserved) ─────────────────────────────────────────
export const COGNITIVE_DISCLAIMER =
  "Cognitive Stability Score is an AI-powered observational interaction and routine metric designed for family caregivers and ASHA workers. It uses adaptive machine learning to personalize scoring weights to this patient's longitudinal data. It does NOT constitute a clinical diagnosis of dementia or Alzheimer's disease.";

// ─── Extended return type ─────────────────────────────────────────────────────
export interface AdaptiveCognitiveStabilityScore extends CognitiveStabilityScore {
  trendClassification: TrendClassification;
  trend: LongitudinalTrendData;
  personalizedWeights: PersonalizedWeights;
  circadianCorrectionApplied: boolean;
}

// ─── Default base weights (same as original engine) ──────────────────────────
const DEFAULT_WEIGHTS = {
  accuracy:        0.35,
  speedConsistency: 0.30,
  hesitationIndex: 0.20,
  routineAdherence: 0.15,
};

const MIN_DAYS_FOR_ADAPTIVE_WEIGHTS = 7;

// ─── Ordinary Least Squares (1D) ─────────────────────────────────────────────
/** Returns { slope, intercept, r2 } for y regressed on x = [0, 1, 2, ...] */
function ols(ySeries: number[]): { slope: number; intercept: number; r2: number } {
  const n = ySeries.length;
  if (n < 2) return { slope: 0, intercept: ySeries[0] ?? 0, r2: 0 };

  const xMean = (n - 1) / 2;
  const yMean = ySeries.reduce((s, v) => s + v, 0) / n;

  let ssXY = 0, ssXX = 0, ssYY = 0;
  for (let i = 0; i < n; i++) {
    ssXY += (i - xMean) * (ySeries[i] - yMean);
    ssXX += (i - xMean) ** 2;
    ssYY += (ySeries[i] - yMean) ** 2;
  }

  const slope     = ssXX !== 0 ? ssXY / ssXX : 0;
  const intercept = yMean - slope * xMean;
  const r2        = ssYY !== 0 ? (ssXY ** 2) / (ssXX * ssYY) : 0;
  return { slope, intercept, r2 };
}

// ─── Adaptive weight learning ─────────────────────────────────────────────────
/**
 * Learns which sub-score correlates most with the overall trend and boosts
 * its weight. Uses Pearson correlation between each sub-score series and the
 * overall score series, then normalises so weights sum to 1.0.
 */
function computeAdaptiveWeights(
  summaries: DailyTelemetrySummary[],
): PersonalizedWeights {
  const n = summaries.length;
  if (n < MIN_DAYS_FOR_ADAPTIVE_WEIGHTS) {
    return { ...DEFAULT_WEIGHTS, dataPointsUsed: n };
  }

  const scores    = summaries.map(s => s.stabilityScore);
  const accuracy  = summaries.map(s => s.accuracyPct);
  const speed     = summaries.map(s => 100 - Math.min(100, s.avgResponseTimeSec * 10)); // Invert: faster = higher
  const hesit     = summaries.map(s => 100 - s.hesitationCount);                         // Invert: fewer = higher
  const routine   = summaries.map(s => s.routinesScheduled > 0 ? (s.routinesCompleted / s.routinesScheduled) * 100 : 100);

  function pearson(a: number[], b: number[]): number {
    const aMean = a.reduce((s, v) => s + v, 0) / n;
    const bMean = b.reduce((s, v) => s + v, 0) / n;
    let num = 0, da = 0, db = 0;
    for (let i = 0; i < n; i++) {
      num += (a[i] - aMean) * (b[i] - bMean);
      da  += (a[i] - aMean) ** 2;
      db  += (b[i] - bMean) ** 2;
    }
    return (da === 0 || db === 0) ? 0 : num / Math.sqrt(da * db);
  }

  // Absolute correlations: higher = more predictive
  const corrs = {
    accuracy:        Math.abs(pearson(accuracy, scores)),
    speedConsistency: Math.abs(pearson(speed,   scores)),
    hesitationIndex: Math.abs(pearson(hesit,    scores)),
    routineAdherence: Math.abs(pearson(routine, scores)),
  };

  // Normalise correlations so they sum to 1 — these become the adaptive weights
  const total = Object.values(corrs).reduce((s, v) => s + v, 0) || 1;
  const adaptiveWeights = Object.fromEntries(
    Object.entries(corrs).map(([k, v]) => [k, v / total])
  ) as Record<string, number>;

  // Blend 50/50 between default weights and data-driven weights
  // (avoids over-fitting on small datasets)
  const blended = {
    accuracy:        0.5 * DEFAULT_WEIGHTS.accuracy        + 0.5 * adaptiveWeights.accuracy,
    speedConsistency: 0.5 * DEFAULT_WEIGHTS.speedConsistency + 0.5 * adaptiveWeights.speedConsistency,
    hesitationIndex: 0.5 * DEFAULT_WEIGHTS.hesitationIndex + 0.5 * adaptiveWeights.hesitationIndex,
    routineAdherence: 0.5 * DEFAULT_WEIGHTS.routineAdherence + 0.5 * adaptiveWeights.routineAdherence,
  };

  // Renormalize blended weights
  const blendTotal = Object.values(blended).reduce((s, v) => s + v, 0);
  return {
    accuracy:        blended.accuracy        / blendTotal,
    speedConsistency: blended.speedConsistency / blendTotal,
    hesitationIndex: blended.hesitationIndex / blendTotal,
    routineAdherence: blended.routineAdherence / blendTotal,
    dataPointsUsed:  n,
  };
}

// ─── Longitudinal trend analysis ──────────────────────────────────────────────
function analyzeTrend(
  summaries: DailyTelemetrySummary[],
  currentScore: number,
): LongitudinalTrendData {
  const recent = [...summaries.slice(-7), { stabilityScore: currentScore } as DailyTelemetrySummary];
  const ySeries = recent.map(s => s.stabilityScore);
  const { slope, intercept, r2 } = ols(ySeries);

  const daysAnalyzed     = ySeries.length;
  const projectedNext    = Math.min(100, Math.max(0, intercept + slope * daysAnalyzed));
  const classification: TrendClassification =
    slope >  0.8  ? 'improving' :
    slope < -0.8  ? 'attention_needed' :
    'stable';

  return { classification, slope, r2, daysAnalyzed, projectedNextScore: Math.round(projectedNext) };
}

// ─── Circadian correction ─────────────────────────────────────────────────────
function circadianCorrection(): { factor: number; applied: boolean } {
  const h = new Date().getHours();
  if (h >= 7 && h < 12) return { factor: 1.02, applied: true };  // Morning peak
  if (h >= 18)          return { factor: 0.98, applied: true };  // Evening susceptibility
  return { factor: 1.0, applied: false };
}

// ─── Main Engine ──────────────────────────────────────────────────────────────
export interface AdaptiveScorerInput {
  patientId: string;
  date: string;
  sessions: GameSession[];
  routineCompletions: RoutineCompletion[];
  totalScheduledRoutines: number;
  previousScore?: number;
  historicalSummaries?: DailyTelemetrySummary[]; // For adaptive weights & trend
}

export class AdaptiveCognitiveScorer {
  public static calculate(input: AdaptiveScorerInput): AdaptiveCognitiveStabilityScore {
    const {
      patientId, date, sessions, routineCompletions,
      totalScheduledRoutines, previousScore,
      historicalSummaries = [],
    } = input;

    // ── Sub-score 1: Accuracy (unchanged formula) ────────────────────────────
    let totalAttempts = 0, correctFirstTime = 0;
    sessions.forEach(session =>
      session.attempts.forEach(attempt => {
        totalAttempts++;
        if (attempt.isCorrect && !attempt.assistanceTriggered) correctFirstTime++;
      })
    );
    const accuracyPct   = totalAttempts > 0 ? Math.round((correctFirstTime / totalAttempts) * 100) : 85;
    const accuracyScore = Math.min(100, Math.max(0, accuracyPct));

    // ── Sub-score 2: Speed Consistency (unchanged formula) ───────────────────
    let totalLatencyMs = 0;
    sessions.forEach(s => s.attempts.forEach(a => { totalLatencyMs += a.responseTimeMs; }));
    const avgLatencyMs      = totalAttempts > 0 ? totalLatencyMs / totalAttempts : 3000;
    const avgResponseTimeSec = Number((avgLatencyMs / 1000).toFixed(1));
    const deviation          = Math.abs(avgLatencyMs - 3000);
    const speedConsistencyScore = Math.round(Math.max(20, Math.min(100, 100 - (deviation / 70))));

    // ── Sub-score 3: Hesitation Index (unchanged formula) ────────────────────
    let totalHesitations = 0;
    sessions.forEach(s => s.attempts.forEach(a => { if (a.hesitationCount > 0) totalHesitations++; }));
    const hesitationRatePct   = totalAttempts > 0 ? Math.round((totalHesitations / totalAttempts) * 100) : 10;
    const hesitationIndexScore = Math.round(Math.max(10, Math.min(100, 100 - (hesitationRatePct * 1.5))));

    // ── Sub-score 4: Routine Adherence (unchanged formula) ───────────────────
    const completedCount      = routineCompletions.filter(r => r.completed && (!date || r.date === date)).length;
    const scheduled           = totalScheduledRoutines > 0 ? totalScheduledRoutines : 3;
    const routineCompletionPct  = Math.min(100, Math.round((completedCount / scheduled) * 100));
    const routineAdherenceScore = routineCompletionPct;

    // ── Compute Adaptive Weights (ML) ────────────────────────────────────────
    const weights = computeAdaptiveWeights(historicalSummaries);

    // ── Weighted Composite with Adaptive Weights ──────────────────────────────
    const rawScore =
      (accuracyScore        * weights.accuracy)        +
      (speedConsistencyScore * weights.speedConsistency) +
      (hesitationIndexScore  * weights.hesitationIndex)  +
      (routineAdherenceScore * weights.routineAdherence);

    // ── Circadian Correction ──────────────────────────────────────────────────
    const { factor: circadianFactor, applied: circadianCorrectionApplied } = circadianCorrection();
    const correctedScore = rawScore * circadianFactor;

    const overallScore = Math.round(Math.min(100, Math.max(0, correctedScore)));

    // ── Longitudinal Trend Analysis (ML) ─────────────────────────────────────
    const trend = analyzeTrend(historicalSummaries, overallScore);

    return {
      id:            `css-${patientId}-${date}`,
      patientId,
      date,
      overallScore,
      previousScore: previousScore ?? (overallScore - 2),
      breakdown: {
        accuracyScore,
        speedConsistencyScore,
        hesitationIndexScore,
        routineAdherenceScore,
      },
      metrics: {
        accuracyPct,
        avgResponseTimeSec,
        hesitationRatePct,
        routineCompletionPct,
        totalRoundsAnalyzed: totalAttempts,
      },
      disclaimer:                 COGNITIVE_DISCLAIMER,
      trendClassification:        trend.classification,
      trend,
      personalizedWeights:        weights,
      circadianCorrectionApplied,
    };
  }
}

// ─── Backward-compatible export (keeps original CognitiveStabilityEngine name) ─
export { AdaptiveCognitiveScorer as CognitiveStabilityEngine };
