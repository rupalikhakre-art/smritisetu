import { GameAttempt } from '../../types/game';

export interface DDAEngineState {
  currentLevel: 1 | 2 | 3 | 4;
  consecutiveSuccesses: number;
  consecutiveHesitations: number;
  consecutiveAssists: number;
  rollingWindow: {
    accuracy: number; // 0 to 1
    avgLatencyMs: number;
    hesitationRate: number; // 0 to 1
  };
}

export interface DDAResult {
  nextLevel: 1 | 2 | 3 | 4;
  reason: string;
  explanation: string;
  adjustmentType: 'increase' | 'decrease' | 'maintain';
}

export class DynamicDifficultyEngine {
  private state: DDAEngineState;

  constructor(initialLevel: 1 | 2 | 3 | 4 = 1) {
    this.state = {
      currentLevel: initialLevel,
      consecutiveSuccesses: 0,
      consecutiveHesitations: 0,
      consecutiveAssists: 0,
      rollingWindow: {
        accuracy: 1.0,
        avgLatencyMs: 3000,
        hesitationRate: 0,
      },
    };
  }

  public getState(): DDAEngineState {
    return { ...this.state };
  }

  public reset(level: 1 | 2 | 3 | 4 = 1): void {
    this.state = {
      currentLevel: level,
      consecutiveSuccesses: 0,
      consecutiveHesitations: 0,
      consecutiveAssists: 0,
      rollingWindow: {
        accuracy: 1.0,
        avgLatencyMs: 3000,
        hesitationRate: 0,
      },
    };
  }

  /**
   * Deterministic evaluation following zero-frustration rules.
   * Never makes sharp jumps (only +/- 1 level at most).
   */
  public evaluateAttempt(attempt: GameAttempt, recentAttempts: GameAttempt[] = []): DDAResult {
    const history = [...recentAttempts, attempt];
    const windowSlice = history.slice(-5);

    // Compute rolling metrics
    const totalInWindow = windowSlice.length;
    const correctCount = windowSlice.filter(a => a.isCorrect && !a.assistanceTriggered).length;
    const rollingAccuracy = totalInWindow > 0 ? correctCount / totalInWindow : 1;
    const avgLatencyMs = totalInWindow > 0 
      ? windowSlice.reduce((sum, a) => sum + a.responseTimeMs, 0) / totalInWindow 
      : attempt.responseTimeMs;
    const hesitationCount = windowSlice.filter(a => a.hesitationCount > 0).length;
    const rollingHesitation = totalInWindow > 0 ? hesitationCount / totalInWindow : 0;

    this.state.rollingWindow = {
      accuracy: rollingAccuracy,
      avgLatencyMs,
      hesitationRate: rollingHesitation,
    };

    // Case 1: Required gentle assistance or was incorrect
    if (attempt.assistanceTriggered || !attempt.isCorrect) {
      this.state.consecutiveSuccesses = 0;
      this.state.consecutiveAssists++;

      // If user needed assistance twice consecutively, reduce visual complexity
      if (this.state.consecutiveAssists >= 2 && this.state.currentLevel > 1) {
        this.state.currentLevel = (this.state.currentLevel - 1) as 1 | 2 | 3 | 4;
        this.state.consecutiveAssists = 0;
        return {
          nextLevel: this.state.currentLevel,
          reason: 'Reducing visual complexity',
          explanation: 'Patient needed assistance in recent rounds; reduced choices to keep experience calming and frustration-free.',
          adjustmentType: 'decrease',
        };
      }

      return {
        nextLevel: this.state.currentLevel,
        reason: 'Providing supportive guidance',
        explanation: 'Assistance rendered with golden glow highlighting target; maintaining current comfort level.',
        adjustmentType: 'maintain',
      };
    }

    // Case 2: Hesitation detected (hesitation count >= 2 or latency > 6500ms)
    if (attempt.hesitationCount >= 2 || attempt.responseTimeMs > 6500) {
      this.state.consecutiveHesitations++;
      this.state.consecutiveSuccesses = 0;

      if (this.state.consecutiveHesitations >= 2 && this.state.currentLevel > 1) {
        this.state.currentLevel = (this.state.currentLevel - 1) as 1 | 2 | 3 | 4;
        this.state.consecutiveHesitations = 0;
        return {
          nextLevel: this.state.currentLevel,
          reason: 'Easing pace due to hesitation',
          explanation: 'Consistent pauses detected; lowering card options to alleviate potential mental fatigue.',
          adjustmentType: 'decrease',
        };
      }

      return {
        nextLevel: this.state.currentLevel,
        reason: 'Allowing time and comfort',
        explanation: 'Patient taking deliberate time; keeping current level unchanged.',
        adjustmentType: 'maintain',
      };
    }

    // Case 3: Confident, fast, unassisted success
    if (attempt.isCorrect && attempt.hesitationCount === 0 && attempt.responseTimeMs < 4500) {
      this.state.consecutiveSuccesses++;
      this.state.consecutiveHesitations = 0;
      this.state.consecutiveAssists = 0;

      // Requires 3 clean consecutive rounds before stepping up
      if (this.state.consecutiveSuccesses >= 3 && this.state.currentLevel < 4) {
        this.state.currentLevel = (this.state.currentLevel + 1) as 1 | 2 | 3 | 4;
        this.state.consecutiveSuccesses = 0;
        return {
          nextLevel: this.state.currentLevel,
          reason: 'Gradual cognitive engagement',
          explanation: 'Patient showed 3 consecutive smooth, unassisted interactions; gently introducing an additional cultural motif.',
          adjustmentType: 'increase',
        };
      }
    }

    return {
      nextLevel: this.state.currentLevel,
      reason: 'Optimal comfort level',
      explanation: 'Interaction pace is balanced; continuing with current settings.',
      adjustmentType: 'maintain',
    };
  }
}
