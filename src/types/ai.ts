/**
 * AI/ML Type Definitions for Smriti Setu
 * Covers: Adaptive DDA Q-table, Patient Baselines, Trend Classification, Voice AI
 */

// ─── Module 1: Adaptive Difficulty Agent ─────────────────────────────────────

/** Discretized state key used as Q-table row index */
export type DDAStateKey = string; // e.g. "acc:high|lat:normal|hes:low|tod:morning|streak:2"

export type DifficultyLevel = 1 | 2 | 3 | 4;

export interface QTableEntry {
  level: DifficultyLevel;
  qValues: Record<DifficultyLevel, number>; // Q(state, action) for each level
  visitCount: number;
}

export interface AdaptiveDDAModelState {
  patientId: string;
  qtable: Record<DDAStateKey, QTableEntry>;
  totalAttempts: number;
  epsilon: number;           // Exploration rate (decays 0.3 → 0.05 over 50 attempts)
  lastUpdated: string;       // ISO timestamp
}

// ─── Module 2: Personalized Anomaly Detector ─────────────────────────────────

export interface PatientBaselineMetrics {
  latencyRatioMean: number;  // Mean of evening/morning latency ratio across history
  latencyRatioStd: number;   // Std deviation
  hesitationRateMean: number;
  hesitationRateStd: number;
  accuracyMean: number;
  accuracyStd: number;
  routineCompletionMean: number;
  routineCompletionStd: number;
  baselineDays: number;      // Number of days used to compute this baseline
  lastUpdated: string;
}

export interface PatientBaseline {
  patientId: string;
  metrics: PatientBaselineMetrics;
  isEstablished: boolean;    // true when baselineDays >= 5
}

export type AlertSeverityLevel = 'info' | 'observation_needed' | 'attention_recommended';

export interface AnomalyScore {
  feature: string;
  observed: number;
  personalizedThreshold: number;
  zScore: number;
  isAnomaly: boolean;
}

// ─── Module 3: Adaptive Cognitive Scorer ─────────────────────────────────────

export type TrendClassification = 'improving' | 'stable' | 'attention_needed';

export interface PersonalizedWeights {
  accuracy: number;
  speedConsistency: number;
  hesitationIndex: number;
  routineAdherence: number;
  dataPointsUsed: number;    // Days used to compute weights
}

export interface LongitudinalTrendData {
  classification: TrendClassification;
  slope: number;             // Score change per day (linear regression)
  r2: number;                // Goodness of fit (0–1)
  daysAnalyzed: number;
  projectedNextScore: number;
}

// ─── Module 4: Multilingual Voice AI ─────────────────────────────────────────

export type SupportedLanguage = 'en' | 'as' | 'mizo';

export interface VoiceCommandResult {
  transcript: string;
  intent: 'confirm' | 'deny' | 'repeat' | 'help' | 'unknown';
  confidence: number;        // 0–1
  language: SupportedLanguage;
}

export interface PhoneticPhraseEntry {
  key: string;
  en: string;
  as: string;   // Assamese phonetic (romanized, for TTS pronunciation)
  mizo: string;
}

// ─── AI Model State Store (IndexedDB) ────────────────────────────────────────

export interface AIModelStore {
  id: string; // e.g. 'dda_qtable_patient-001' | 'baseline_patient-001'
  type: 'dda_qtable' | 'patient_baseline';
  data: AdaptiveDDAModelState | PatientBaseline;
  updatedAt: string;
}
