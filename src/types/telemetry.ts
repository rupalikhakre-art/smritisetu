export interface CognitiveStabilityScore {
  id: string;
  patientId: string;
  date: string; // YYYY-MM-DD
  overallScore: number; // 0 to 100
  previousScore?: number; // For trend indicator
  breakdown: {
    accuracyScore: number; // 0-100 (Weight: 35%)
    speedConsistencyScore: number; // 0-100 (Weight: 30%)
    hesitationIndexScore: number; // 0-100 (Weight: 20%)
    routineAdherenceScore: number; // 0-100 (Weight: 15%)
  };
  metrics: {
    accuracyPct: number;
    avgResponseTimeSec: number;
    hesitationRatePct: number;
    routineCompletionPct: number;
    totalRoundsAnalyzed: number;
  };
  disclaimer: string;
}

export interface DailyTelemetrySummary {
  date: string; // YYYY-MM-DD
  stabilityScore: number;
  accuracyPct: number;
  avgResponseTimeSec: number;
  hesitationCount: number;
  routinesCompleted: number;
  routinesScheduled: number;
  sessionsPlayed: number;
  sundowningScore?: number; // Latency ratio evening vs morning
}
