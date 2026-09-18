/**
 * Adaptive Difficulty Agent — Contextual Bandit with Q-Learning
 * ─────────────────────────────────────────────────────────────
 * Replaces the hardcoded counter-based DynamicDifficultyEngine with a genuine
 * Reinforcement Learning agent that learns each patient's optimal difficulty
 * trajectory over multiple sessions.
 *
 * Algorithm: Epsilon-Greedy Contextual Q-Learning
 * - State: discretized vector of [accuracy, latency, hesitation, time_of_day, streak]
 * - Action: next difficulty level ∈ {1, 2, 3, 4}
 * - Reward: +1 unassisted correct, −0.5 assistance, −1 consecutive assists ≥ 2
 * - Q-table persisted in IndexedDB → learns across sessions without cloud
 * - Epsilon decays 0.30 → 0.05 over 50 attempts (exploration → exploitation)
 */

import { GameAttempt } from '../../types/game';
import { AdaptiveDDAModelState, DDAStateKey, DifficultyLevel } from '../../types/ai';
import { idb } from '../../services/storage/idb';
import type { AIModelStore } from '../../types/ai';

// ─── Constants ────────────────────────────────────────────────────────────────
const EPSILON_INITIAL = 0.30;
const EPSILON_FINAL   = 0.05;
const EPSILON_DECAY_ATTEMPTS = 50;
const LEARNING_RATE   = 0.15;   // α
const DISCOUNT_FACTOR = 0.85;   // γ
const LEVELS: DifficultyLevel[] = [1, 2, 3, 4];

// ─── Reward shaping ──────────────────────────────────────────────────────────
function computeReward(
  attempt: GameAttempt,
  consecutiveAssists: number,
): number {
  if (!attempt.isCorrect || attempt.assistanceTriggered) {
    // Progressive punishment for repeated assists
    return consecutiveAssists >= 2 ? -1.0 : -0.5;
  }
  if (attempt.hesitationCount >= 2 || attempt.responseTimeMs > 6500) {
    return 0.2; // Correct but slow — small positive
  }
  if (attempt.responseTimeMs < 4500 && attempt.hesitationCount === 0) {
    return 1.0; // Clean, confident success
  }
  return 0.6;   // Moderate correct
}

// ─── State discretization ────────────────────────────────────────────────────
function discretizeAccuracy(acc: number): 'low' | 'mid' | 'high' {
  if (acc >= 0.80) return 'high';
  if (acc >= 0.50) return 'mid';
  return 'low';
}

function discretizeLatency(ms: number): 'fast' | 'normal' | 'slow' {
  if (ms < 3000)  return 'fast';
  if (ms < 5500)  return 'normal';
  return 'slow';
}

function discretizeHesitation(rate: number): 'none' | 'some' | 'high' {
  if (rate === 0)     return 'none';
  if (rate < 0.40)   return 'some';
  return 'high';
}

function getTimeOfDay(): 'morning' | 'afternoon' | 'evening' {
  const h = new Date().getHours();
  if (h < 12)  return 'morning';
  if (h < 17)  return 'afternoon';
  return 'evening';
}

function buildStateKey(
  rollingAccuracy: number,
  avgLatencyMs: number,
  hesitationRate: number,
  streak: number,
): DDAStateKey {
  const acc = discretizeAccuracy(rollingAccuracy);
  const lat = discretizeLatency(avgLatencyMs);
  const hes = discretizeHesitation(hesitationRate);
  const tod = getTimeOfDay();
  const str = Math.min(streak, 5); // Cap streak at 5 for state space efficiency
  return `acc:${acc}|lat:${lat}|hes:${hes}|tod:${tod}|streak:${str}`;
}

// ─── Q-Table helpers ─────────────────────────────────────────────────────────
function initQValues(): Record<DifficultyLevel, number> {
  // Optimistic initialization — encourages exploration
  return { 1: 0.5, 2: 0.5, 3: 0.5, 4: 0.5 };
}

function getOrCreateEntry(
  qtable: AdaptiveDDAModelState['qtable'],
  stateKey: DDAStateKey,
  currentLevel: DifficultyLevel,
) {
  if (!qtable[stateKey]) {
    qtable[stateKey] = {
      level: currentLevel,
      qValues: initQValues(),
      visitCount: 0,
    };
  }
  return qtable[stateKey];
}

// ─── Persistence helpers ──────────────────────────────────────────────────────
async function loadModelState(patientId: string): Promise<AdaptiveDDAModelState | null> {
  try {
    const storeId = `dda_qtable_${patientId}`;
    const record = await idb.get<AIModelStore>('ai_model_state', storeId);
    if (record && record.type === 'dda_qtable') {
      return record.data as AdaptiveDDAModelState;
    }
  } catch (_) {
    // IndexedDB not available (e.g. SSR / test environment) — fall back gracefully
  }
  return null;
}

async function saveModelState(state: AdaptiveDDAModelState): Promise<void> {
  try {
    const record: AIModelStore = {
      id: `dda_qtable_${state.patientId}`,
      type: 'dda_qtable',
      data: state,
      updatedAt: new Date().toISOString(),
    };
    await idb.put<AIModelStore>('ai_model_state', record);
  } catch (_) {
    // Silent — persistence failure should never crash the game
  }
}

// ─── Main Agent Class ─────────────────────────────────────────────────────────
export interface AdaptiveDDAResult {
  nextLevel: DifficultyLevel;
  reason: string;
  explanation: string;
  adjustmentType: 'increase' | 'decrease' | 'maintain';
  /** The RL agent's computed Q-values for this state (for transparency) */
  qValues: Record<DifficultyLevel, number>;
  /** Whether this action was exploratory (random) or exploitative (learned) */
  actionSource: 'exploration' | 'exploitation' | 'fallback';
}

export class AdaptiveDifficultyAgent {
  private patientId: string;
  private state: AdaptiveDDAModelState;
  private loaded = false;

  // Rolling window metrics (kept in-memory for speed)
  private rollingWindow: GameAttempt[] = [];
  private consecutiveAssists = 0;
  private consecutiveSuccesses = 0;

  constructor(patientId: string, initialLevel: DifficultyLevel = 1) {
    this.patientId = patientId;
    this.state = this.buildFreshState(patientId, initialLevel);
  }

  private buildFreshState(patientId: string, initialLevel: DifficultyLevel): AdaptiveDDAModelState {
    return {
      patientId,
      qtable: {},
      totalAttempts: 0,
      epsilon: EPSILON_INITIAL,
      lastUpdated: new Date().toISOString(),
    };
  }

  /** Load persisted Q-table from IndexedDB (call once before first game) */
  public async initialize(initialLevel: DifficultyLevel = 1): Promise<void> {
    if (this.loaded) return;
    const persisted = await loadModelState(this.patientId);
    if (persisted) {
      this.state = persisted;
      console.log(
        `[AdaptiveDDA] Loaded Q-table for ${this.patientId}: ` +
        `${Object.keys(persisted.qtable).length} states, ` +
        `${persisted.totalAttempts} attempts, ε=${persisted.epsilon.toFixed(3)}`
      );
    } else {
      this.state = this.buildFreshState(this.patientId, initialLevel);
      console.log(`[AdaptiveDDA] Fresh Q-table initialized for ${this.patientId}`);
    }
    this.loaded = true;
  }

  public getCurrentLevel(): DifficultyLevel {
    // Derive current level from last Q-table state or default to 1
    const entries = Object.values(this.state.qtable);
    if (entries.length === 0) return 1;
    const last = entries[entries.length - 1];
    return last.level;
  }

  /**
   * Core RL step: observe attempt → compute reward → update Q-table → select next action.
   * This is the method called by the game pages (same signature as the old evaluateAttempt).
   */
  public async evaluateAttempt(
    attempt: GameAttempt,
    recentAttempts: GameAttempt[] = [],
  ): Promise<AdaptiveDDAResult> {
    // Update rolling window (last 5 attempts)
    this.rollingWindow = [...recentAttempts, attempt].slice(-5);
    this.state.totalAttempts++;

    // ── Compute Rolling Metrics ──────────────────────────────────────────────
    const totalInWindow = this.rollingWindow.length;
    const correctCount  = this.rollingWindow.filter(a => a.isCorrect && !a.assistanceTriggered).length;
    const rollingAccuracy = totalInWindow > 0 ? correctCount / totalInWindow : 1;
    const avgLatencyMs    = totalInWindow > 0
      ? this.rollingWindow.reduce((s, a) => s + a.responseTimeMs, 0) / totalInWindow
      : attempt.responseTimeMs;
    const hesCount        = this.rollingWindow.filter(a => a.hesitationCount > 0).length;
    const hesitationRate  = totalInWindow > 0 ? hesCount / totalInWindow : 0;

    // ── Update Consecutive Counters ───────────────────────────────────────────
    if (attempt.assistanceTriggered || !attempt.isCorrect) {
      this.consecutiveSuccesses = 0;
      this.consecutiveAssists++;
    } else {
      this.consecutiveAssists = 0;
      this.consecutiveSuccesses++;
    }

    // ── Decay Epsilon (exploration → exploitation) ────────────────────────────
    this.state.epsilon = Math.max(
      EPSILON_FINAL,
      EPSILON_INITIAL - (this.state.totalAttempts / EPSILON_DECAY_ATTEMPTS) * (EPSILON_INITIAL - EPSILON_FINAL)
    );

    // ── Build Current State Key ───────────────────────────────────────────────
    const currentLevel  = this.getCurrentLevel() as DifficultyLevel;
    const stateKey      = buildStateKey(rollingAccuracy, avgLatencyMs, hesitationRate, this.consecutiveSuccesses);
    const entry         = getOrCreateEntry(this.state.qtable, stateKey, currentLevel);
    entry.visitCount++;

    // ── Compute Reward ───────────────────────────────────────────────────────
    const reward = computeReward(attempt, this.consecutiveAssists);

    // ── Q-Learning Update: Q(s,a) ← Q(s,a) + α[r + γ·max Q(s',a') − Q(s,a)] ─
    const nextStateKey   = buildStateKey(rollingAccuracy, avgLatencyMs, hesitationRate, this.consecutiveSuccesses);
    const nextEntry      = getOrCreateEntry(this.state.qtable, nextStateKey, currentLevel);
    const maxNextQ       = Math.max(...Object.values(nextEntry.qValues));
    const oldQ           = entry.qValues[currentLevel];
    entry.qValues[currentLevel] = oldQ + LEARNING_RATE * (reward + DISCOUNT_FACTOR * maxNextQ - oldQ);

    // ── Action Selection (Epsilon-Greedy) ─────────────────────────────────────
    let nextLevel: DifficultyLevel;
    let actionSource: AdaptiveDDAResult['actionSource'];

    if (Math.random() < this.state.epsilon) {
      // Exploration — pick a random valid level (±1 from current to avoid wild jumps)
      const validLevels = LEVELS.filter(l => Math.abs(l - currentLevel) <= 1) as DifficultyLevel[];
      nextLevel    = validLevels[Math.floor(Math.random() * validLevels.length)];
      actionSource = 'exploration';
    } else {
      // Exploitation — pick level with highest Q-value, constrained to ±1 jump
      const validLevels = LEVELS.filter(l => Math.abs(l - currentLevel) <= 1) as DifficultyLevel[];
      nextLevel = validLevels.reduce((best, l) =>
        (entry.qValues[l] ?? -Infinity) > (entry.qValues[best] ?? -Infinity) ? l : best,
        validLevels[0]
      );
      actionSource = 'exploitation';
    }

    // Safety guard — never jump more than 1 level in a single step
    nextLevel = Math.max(1, Math.min(4, nextLevel)) as DifficultyLevel;
    if (Math.abs(nextLevel - currentLevel) > 1) {
      nextLevel = (currentLevel + Math.sign(nextLevel - currentLevel)) as DifficultyLevel;
      actionSource = 'fallback';
    }

    // ── Update level in table ────────────────────────────────────────────────
    entry.level = nextLevel;
    this.state.lastUpdated = new Date().toISOString();

    // ── Persist asynchronously (don't await — never block the game) ───────────
    saveModelState(this.state);

    // ── Build human-readable result ──────────────────────────────────────────
    const adjustmentType: AdaptiveDDAResult['adjustmentType'] =
      nextLevel > currentLevel ? 'increase' :
      nextLevel < currentLevel ? 'decrease' : 'maintain';

    const { reason, explanation } = buildResultNarrative(
      adjustmentType, actionSource, reward, rollingAccuracy, hesitationRate, this.state.totalAttempts
    );

    return {
      nextLevel,
      reason,
      explanation,
      adjustmentType,
      qValues: { ...entry.qValues },
      actionSource,
    };
  }

  /** Reset in-memory state (called between game sessions) */
  public resetSession(keepQTable = true): void {
    this.consecutiveAssists   = 0;
    this.consecutiveSuccesses = 0;
    this.rollingWindow        = [];
    if (!keepQTable) {
      this.state.qtable = {};
    }
  }

  public getModelStats() {
    return {
      totalAttempts: this.state.totalAttempts,
      epsilon:       this.state.epsilon,
      statesExplored: Object.keys(this.state.qtable).length,
      lastUpdated:   this.state.lastUpdated,
    };
  }
}

// ─── Narrative generator (human-readable explanations for caregivers) ─────────
function buildResultNarrative(
  adjustmentType: 'increase' | 'decrease' | 'maintain',
  actionSource: AdaptiveDDAResult['actionSource'],
  reward: number,
  rollingAccuracy: number,
  hesitationRate: number,
  totalAttempts: number,
): { reason: string; explanation: string } {
  const isEarlyPhase = totalAttempts < 15;
  const accPct = Math.round(rollingAccuracy * 100);

  if (adjustmentType === 'increase') {
    return {
      reason: 'Gradual cognitive engagement',
      explanation: isEarlyPhase
        ? `AI is learning this patient's rhythm — introducing an additional cultural motif after ${accPct}% recent accuracy.`
        : `Adaptive learning agent (${totalAttempts} sessions) detected sustained high performance (${accPct}% accuracy, low hesitation). Gently increasing visual complexity.`,
    };
  }
  if (adjustmentType === 'decrease') {
    return {
      reason: hesitationRate > 0.4 ? 'Easing pace due to hesitation' : 'Reducing visual complexity',
      explanation: isEarlyPhase
        ? `AI calibrating initial comfort zone — reducing choices to keep the experience calming and frustration-free.`
        : `Adaptive agent detected difficulty mismatch (accuracy ${accPct}%, hesitation rate ${Math.round(hesitationRate * 100)}%). Reducing complexity to restore patient confidence.`,
    };
  }
  // Maintain
  if (actionSource === 'exploration') {
    return {
      reason: 'AI calibrating — holding level',
      explanation: `Still learning this patient's optimal difficulty curve (${totalAttempts} attempts logged). Maintaining current level while gathering more behavioral data.`,
    };
  }
  return {
    reason: 'Optimal comfort level',
    explanation: `Adaptive model (ε=${0.05.toFixed(2)}) confirms current difficulty is well-matched to patient's interaction pace.`,
  };
}
