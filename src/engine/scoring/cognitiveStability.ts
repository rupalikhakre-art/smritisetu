import { GameSession } from '../../types/game';
import { RoutineCompletion } from '../../types/routine';
import { CognitiveStabilityScore } from '../../types/telemetry';

export const COGNITIVE_DISCLAIMER = 
  "Cognitive Stability Score is an observational interaction and routine metric designed for family caregivers and ASHA workers. It does NOT constitute a clinical diagnosis of dementia or Alzheimer's disease.";

export interface StabilityInputData {
  patientId: string;
  date: string;
  sessions: GameSession[];
  routineCompletions: RoutineCompletion[];
  totalScheduledRoutines: number;
  previousScore?: number;
}

export class CognitiveStabilityEngine {
  /**
   * Calculates explainable Cognitive Stability Score (0 - 100)
   */
  public static calculate(input: StabilityInputData): CognitiveStabilityScore {
    const { patientId, date, sessions, routineCompletions, totalScheduledRoutines, previousScore } = input;

    // 1. Accuracy Metric (Weight: 35%)
    let totalAttempts = 0;
    let correctFirstTime = 0;

    sessions.forEach(session => {
      session.attempts.forEach(attempt => {
        totalAttempts++;
        if (attempt.isCorrect && !attempt.assistanceTriggered) {
          correctFirstTime++;
        }
      });
    });

    const accuracyPct = totalAttempts > 0 
      ? Math.round((correctFirstTime / totalAttempts) * 100)
      : 85; // Default baseline if no sessions yet today
    
    // Scale accuracy directly to 0-100 score
    const accuracyScore = Math.min(100, Math.max(0, accuracyPct));

    // 2. Speed / Latency Consistency Metric (Weight: 30%)
    // Benchmark expected range: 2.2s - 4.5s (2200ms - 4500ms) for elderly users
    let totalLatencyMs = 0;
    sessions.forEach(session => {
      session.attempts.forEach(attempt => {
        totalLatencyMs += attempt.responseTimeMs;
      });
    });

    const avgLatencyMs = totalAttempts > 0 
      ? totalLatencyMs / totalAttempts 
      : 3000;
    const avgResponseTimeSec = Number((avgLatencyMs / 1000).toFixed(1));

    // Penalty applied if response latency drifts significantly beyond 4.5s
    // Optimal is ~3.0s (3000ms)
    const deviation = Math.abs(avgLatencyMs - 3000);
    const speedConsistencyScore = Math.round(
      Math.max(20, Math.min(100, 100 - (deviation / 70)))
    );

    // 3. Hesitation Index Metric (Weight: 20%)
    let totalHesitations = 0;
    sessions.forEach(session => {
      session.attempts.forEach(attempt => {
        if (attempt.hesitationCount > 0) totalHesitations++;
      });
    });

    const hesitationRatePct = totalAttempts > 0
      ? Math.round((totalHesitations / totalAttempts) * 100)
      : 10;
    
    const hesitationIndexScore = Math.round(
      Math.max(10, Math.min(100, 100 - (hesitationRatePct * 1.5)))
    );

    // 4. Routine Adherence Metric (Weight: 15%)
    const completedCount = routineCompletions.filter(r => r.completed && (!date || r.date === date)).length;
    const scheduled = totalScheduledRoutines > 0 ? totalScheduledRoutines : 3;
    const routineCompletionPct = Math.min(100, Math.round((completedCount / scheduled) * 100));
    const routineAdherenceScore = routineCompletionPct;

    // Weighted composite calculation
    const weightedScore = (
      (accuracyScore * 0.35) +
      (speedConsistencyScore * 0.30) +
      (hesitationIndexScore * 0.20) +
      (routineAdherenceScore * 0.15)
    );

    const overallScore = Math.round(Math.min(100, Math.max(0, weightedScore)));

    return {
      id: `css-${patientId}-${date}`,
      patientId,
      date,
      overallScore,
      previousScore: previousScore ?? (overallScore - 2), // Default subtle trend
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
      disclaimer: COGNITIVE_DISCLAIMER,
    };
  }
}
