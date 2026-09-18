/**
 * behavioralDrift.ts — Compatibility Re-export
 * ─────────────────────────────────────────────
 * All logic has been migrated to anomalyDriftEngine.ts (ML-powered personalized
 * anomaly detection using Welford's online algorithm).
 *
 * This file re-exports BehavioralDriftEngine under its original name so the
 * existing test_engines.ts (which imports from this path) continues to work.
 * The evaluateSync() method is aliased as the static evaluate() to match the
 * original synchronous API used in test_engines.ts.
 */

import { AnomalyDriftEngine } from './anomalyDriftEngine';
import { GameSession } from '../../types/game';
import { RoutineCompletion } from '../../types/routine';
import { BehavioralAlert } from '../../types/alerts';

/**
 * Backward-compatible wrapper — uses the synchronous evaluation path
 * of the ML engine (no async IndexedDB baseline lookup needed for tests).
 */
export class BehavioralDriftEngine {
  public static evaluate(
    patientId: string,
    sessions: GameSession[],
    routineCompletions: RoutineCompletion[],
  ): BehavioralAlert[] {
    return AnomalyDriftEngine.evaluateSync(patientId, sessions, routineCompletions);
  }
}
