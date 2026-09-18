/**
 * cognitiveStability.ts — Compatibility Re-export
 * ────────────────────────────────────────────────
 * All logic has been migrated to adaptiveCognitiveScorer.ts (ML-enhanced).
 * This file re-exports everything under the original names so no import paths
 * in external code (e.g. test_engines.ts) need to change.
 */

export {
  AdaptiveCognitiveScorer as CognitiveStabilityEngine,
  COGNITIVE_DISCLAIMER,
} from './adaptiveCognitiveScorer';

export type { AdaptiveScorerInput as StabilityInputData } from './adaptiveCognitiveScorer';
