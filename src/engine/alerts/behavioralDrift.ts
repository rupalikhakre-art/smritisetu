import { GameSession } from '../../types/game';
import { RoutineCompletion } from '../../types/routine';
import { BehavioralAlert } from '../../types/alerts';

export class BehavioralDriftEngine {
  /**
   * Deterministic evaluation of interaction telemetry to identify
   * behavioral drift, hesitation spikes, and evening sundowning patterns.
   */
  public static evaluate(
    patientId: string,
    sessions: GameSession[],
    routineCompletions: RoutineCompletion[]
  ): BehavioralAlert[] {
    const alerts: BehavioralAlert[] = [];

    // Separate morning vs evening sessions
    const morningSessions = sessions.filter(s => s.timeOfDay === 'morning');
    const eveningSessions = sessions.filter(s => s.timeOfDay === 'evening');

    // Rule 1: Sundowning Drift Detection
    if (morningSessions.length > 0 && eveningSessions.length > 0) {
      const morningAvgLatency = morningSessions.reduce((sum, s) => sum + s.averageResponseTimeMs, 0) / morningSessions.length;
      const eveningAvgLatency = eveningSessions.reduce((sum, s) => sum + s.averageResponseTimeMs, 0) / eveningSessions.length;

      // If evening latency is > 35% higher than morning baseline
      const latencyRatio = eveningAvgLatency / (morningAvgLatency || 1);
      if (latencyRatio >= 1.35) {
        const driftPct = Math.round((latencyRatio - 1) * 100);
        alerts.push({
          id: `alert-sundown-${patientId}-${Date.now()}`,
          patientId,
          category: 'sundowning_drift',
          severity: 'observation_needed',
          title: 'Observed Evening Behavioral Change',
          regionalTitle: 'সন্ধ্যা সময়ৰ আচৰণ পৰিৱৰ্তন পৰ্যবেক্ষণ',
          description: `Average interaction response time increased by ${driftPct}% during evening sessions (${(eveningAvgLatency / 1000).toFixed(1)}s vs morning ${(morningAvgLatency / 1000).toFixed(1)}s).`,
          clinicalExplanation: 'Late-day fatigue and natural circadian shifts often influence interaction latency in elderly individuals (sundowning pattern). This is an observational metric and not a diagnostic finding.',
          suggestedAction: 'Ensure warm, uniform room lighting before dusk. Check hydration, offer a familiar warm drink, and keep evening activities calming.',
          timestamp: new Date().toISOString(),
          read: false,
          resolved: false,
        });
      }
    }

    // Rule 2: Sudden Hesitation Spike
    const recentSession = sessions[sessions.length - 1];
    if (recentSession && recentSession.totalHesitations >= 4) {
      alerts.push({
        id: `alert-hesitation-${patientId}-${Date.now()}`,
        patientId,
        category: 'hesitation_spike',
        severity: 'info',
        title: 'Increased Hesitation Pattern Observed',
        regionalTitle: 'দ্বিধাবোধৰ মাত্ৰা বৃদ্ধি পৰ্যবেক্ষণ',
        description: `Patient hesitated ${recentSession.totalHesitations} times during the latest Smriti Xorani session. Adaptive assistance was seamlessly provided.`,
        clinicalExplanation: 'Temporary hesitation can be triggered by eye strain, unfamiliarity with a motif, or mild cognitive fatigue.',
        suggestedAction: 'No immediate medical concern. Confirm that the patient is wearing reading spectacles if prescribed.',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        read: false,
        resolved: false,
      });
    }

    // Rule 3: Routine Adherence Variance
    const uncompletedRoutines = routineCompletions.filter(r => !r.completed);
    if (uncompletedRoutines.length >= 2) {
      alerts.push({
        id: `alert-routine-${patientId}-${Date.now()}`,
        patientId,
        category: 'routine_lapse',
        severity: 'attention_recommended',
        title: 'Daily Routine Check Recommended',
        regionalTitle: 'দৈনন্দিন ৰুটিন পৰীক্ষাৰ পৰামৰ্শ',
        description: `${uncompletedRoutines.length} routine activities remain unconfirmed for today.`,
        clinicalExplanation: 'Consistent daily routines reinforce emotional security and hydration stability.',
        suggestedAction: 'Call or visit Ananya Devi to gently prompt morning tea or afternoon hydration.',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        read: false,
        resolved: false,
      });
    }

    return alerts;
  }
}
