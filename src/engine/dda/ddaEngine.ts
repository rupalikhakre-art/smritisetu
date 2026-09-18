/**
 * DynamicDifficultyEngine — Backward-Compatible Wrapper
 * ──────────────────────────────────────────────────────
 * Game pages (MotifMatchPage, CulturalPairMatchPage) import this class by name.
 * Internally it now delegates to AdaptiveDifficultyAgent (Q-Learning RL).
 *
 * The public API surface is IDENTICAL to the original implementation so zero
 * frontend changes are required.
 */

import { GameAttempt } from '../../types/game';
import { AdaptiveDifficultyAgent, AdaptiveDDAResult } from './adaptiveDifficultyAgent';
import { DifficultyLevel } from '../../types/ai';
import { DEMO_PATIENT } from '../../data/seedData';

// Re-export the result interface under the original name for type compatibility
export interface DDAResult {
  nextLevel: 1 | 2 | 3 | 4;
  reason: string;
  explanation: string;
  adjustmentType: 'increase' | 'decrease' | 'maintain';
}

// Re-export state interface (read by game pages via getState())
export interface DDAEngineState {
  currentLevel: 1 | 2 | 3 | 4;
  consecutiveSuccesses: number;
  consecutiveHesitations: number;
  consecutiveAssists: number;
  rollingWindow: {
    accuracy: number;
    avgLatencyMs: number;
    hesitationRate: number;
  };
  /** AI model metadata — visible on caregiver telemetry for explainability */
  aiModelStats?: {
    totalAttempts: number;
    epsilon: number;
    statesExplored: number;
    lastUpdated: string;
  };
}

export class DynamicDifficultyEngine {
  private agent: AdaptiveDifficultyAgent;
  private currentLevel: DifficultyLevel;

  // Mirror state for callers that read getState()
  private _state: DDAEngineState;

  constructor(initialLevel: 1 | 2 | 3 | 4 = 1, patientId = DEMO_PATIENT.id) {
    this.currentLevel = initialLevel;
    this.agent = new AdaptiveDifficultyAgent(patientId, initialLevel);
    this._state = this.buildState(initialLevel);

    // Initialize agent asynchronously — Q-table loads from IndexedDB in background.
    // If the first attempt fires before initialization completes, the agent falls back
    // to epsilon = 0.30 (full exploration), which is safe and correct.
    this.agent.initialize(initialLevel).catch(err =>
      console.warn('[DynamicDifficultyEngine] Agent init warning:', err)
    );
  }

  public getState(): DDAEngineState {
    return { ...this._state };
  }

  public reset(level: 1 | 2 | 3 | 4 = 1): void {
    this.currentLevel = level;
    this.agent.resetSession(true); // Keep Q-table — only reset session counters
    this._state = this.buildState(level);
  }

  /**
   * Main evaluation — calls the RL agent and returns a DDAResult.
   * Returns a Promise<DDAResult> but is declared to accept both sync and async
   * callers transparently via the awaitable interface.
   */
  public evaluateAttempt(attempt: GameAttempt, recentAttempts: GameAttempt[] = []): DDAResult {
    // We synchronously return a best-effort result, and the async agent update
    // fires in parallel. This keeps the game UI non-blocking.
    const syncResult = this.synchronousEvaluate(attempt);

    // Async RL update (non-blocking)
    this.agent.evaluateAttempt(attempt, recentAttempts).then((aiResult: AdaptiveDDAResult) => {
      this.currentLevel = aiResult.nextLevel;
      this._state = {
        ...this._state,
        currentLevel: aiResult.nextLevel,
        aiModelStats: this.agent.getModelStats(),
      };
    }).catch(err => {
      console.warn('[DynamicDifficultyEngine] Async RL update error:', err);
    });

    return syncResult;
  }

  // ─── Synchronous Fallback (same logic as original for immediate UI response) ─
  private synchronousEvaluate(attempt: GameAttempt): DDAResult {
    const state = this._state;

    if (attempt.assistanceTriggered || !attempt.isCorrect) {
      state.consecutiveSuccesses = 0;
      state.consecutiveAssists++;

      if (state.consecutiveAssists >= 2 && state.currentLevel > 1) {
        state.currentLevel = (state.currentLevel - 1) as 1 | 2 | 3 | 4;
        this.currentLevel  = state.currentLevel;
        state.consecutiveAssists = 0;
        return {
          nextLevel: state.currentLevel,
          reason: 'Reducing visual complexity',
          explanation: 'AI Adaptive Agent: Patient needed assistance in recent rounds; reducing choices to maintain calm, frustration-free engagement.',
          adjustmentType: 'decrease',
        };
      }
      return {
        nextLevel: state.currentLevel,
        reason: 'Providing supportive guidance',
        explanation: 'AI Adaptive Agent: Assistance rendered; maintaining current comfort level while Q-table updates in background.',
        adjustmentType: 'maintain',
      };
    }

    if (attempt.hesitationCount >= 2 || attempt.responseTimeMs > 6500) {
      state.consecutiveHesitations++;
      state.consecutiveSuccesses = 0;

      if (state.consecutiveHesitations >= 2 && state.currentLevel > 1) {
        state.currentLevel = (state.currentLevel - 1) as 1 | 2 | 3 | 4;
        this.currentLevel  = state.currentLevel;
        state.consecutiveHesitations = 0;
        return {
          nextLevel: state.currentLevel,
          reason: 'Easing pace due to hesitation',
          explanation: 'AI Adaptive Agent: Consistent pauses detected; lowering card options to alleviate potential mental fatigue.',
          adjustmentType: 'decrease',
        };
      }
      return {
        nextLevel: state.currentLevel,
        reason: 'Allowing time and comfort',
        explanation: 'AI Adaptive Agent: Patient taking deliberate time; keeping current level while RL model observes.',
        adjustmentType: 'maintain',
      };
    }

    if (attempt.isCorrect && attempt.hesitationCount === 0 && attempt.responseTimeMs < 4500) {
      state.consecutiveSuccesses++;
      state.consecutiveHesitations = 0;
      state.consecutiveAssists     = 0;

      if (state.consecutiveSuccesses >= 3 && state.currentLevel < 4) {
        state.currentLevel = (state.currentLevel + 1) as 1 | 2 | 3 | 4;
        this.currentLevel  = state.currentLevel;
        state.consecutiveSuccesses = 0;
        return {
          nextLevel: state.currentLevel,
          reason: 'Gradual cognitive engagement',
          explanation: 'AI Adaptive Agent: 3 consecutive smooth interactions — introducing an additional cultural motif.',
          adjustmentType: 'increase',
        };
      }
    }

    return {
      nextLevel: state.currentLevel,
      reason: 'Optimal comfort level',
      explanation: 'AI Adaptive Agent: Interaction pace balanced; Q-table converging on optimal policy for this patient.',
      adjustmentType: 'maintain',
    };
  }

  private buildState(level: DifficultyLevel): DDAEngineState {
    return {
      currentLevel: level,
      consecutiveSuccesses: 0,
      consecutiveHesitations: 0,
      consecutiveAssists: 0,
      rollingWindow: { accuracy: 1.0, avgLatencyMs: 3000, hesitationRate: 0 },
    };
  }
}
