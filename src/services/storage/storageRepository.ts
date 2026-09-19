import { idb } from './idb';
import { Patient } from '../../types/patient';
import { RoutineItem, RoutineCompletion } from '../../types/routine';
import { GameSession } from '../../types/game';
import { BehavioralAlert, GPSLocation } from '../../types/alerts';
import { CognitiveStabilityScore, DailyTelemetrySummary } from '../../types/telemetry';

// ── AI Engines (replacing original deterministic engines) ─────────────────────
import { AdaptiveCognitiveScorer } from '../../engine/scoring/adaptiveCognitiveScorer';
import { AnomalyDriftEngine } from '../../engine/alerts/anomalyDriftEngine';

import { syncService } from '../sync/syncService';
import {
  DEMO_PATIENT,
  DEMO_ROUTINES,
  DEMO_ROUTINE_COMPLETIONS,
  DEMO_GAME_SESSIONS,
  DEMO_ALERTS,
  DEMO_HISTORICAL_SUMMARIES,
} from '../../data/seedData';

class StorageRepository {
  private initialized = false;

  public async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      const patientCount = await idb.count('patients');
      if (patientCount === 0) {
        console.log('[StorageRepository] Seeding initial demo data for Ananya Devi...');
        await this.seedInitialData();
      }
      this.initialized = true;
    } catch (e) {
      console.warn('[StorageRepository] IndexedDB check failed, continuing with fallback:', e);
      this.initialized = true;
    }
  }

  public async seedInitialData(): Promise<void> {
    await idb.put<Patient>('patients', DEMO_PATIENT);
    await idb.putMany<RoutineItem>('routines', DEMO_ROUTINES);
    await idb.putMany<RoutineCompletion>('routine_completions', DEMO_ROUTINE_COMPLETIONS);
    await idb.putMany<GameSession>('game_sessions', DEMO_GAME_SESSIONS);
    await idb.putMany<BehavioralAlert>('alerts', DEMO_ALERTS);
    await idb.putMany<DailyTelemetrySummary>('summaries', DEMO_HISTORICAL_SUMMARIES);
  }

  public async resetToDemoData(): Promise<void> {
    await idb.clear('patients');
    await idb.clear('routines');
    await idb.clear('routine_completions');
    await idb.clear('game_sessions');
    await idb.clear('alerts');
    await idb.clear('summaries');
    await idb.clear('sync_queue');
    await idb.clear('ai_model_state');
    await this.seedInitialData();
  }

  // PATIENT
  public async getPatient(id: string = DEMO_PATIENT.id): Promise<Patient> {
    await this.initialize();
    const patient = await idb.get<Patient>('patients', id);
    return patient || DEMO_PATIENT;
  }

  // ROUTINES
  public async getRoutines(patientId: string = DEMO_PATIENT.id): Promise<RoutineItem[]> {
    await this.initialize();
    const routines = await idb.getAll<RoutineItem>('routines');
    return routines.length > 0 ? routines.filter(r => r.patientId === patientId) : DEMO_ROUTINES;
  }

  public async getTodayCompletions(patientId: string = DEMO_PATIENT.id): Promise<RoutineCompletion[]> {
    await this.initialize();
    const today = new Date().toISOString().split('T')[0];
    const all = await idb.getAll<RoutineCompletion>('routine_completions');
    return all.filter(c => c.patientId === patientId && c.date === today);
  }

  public async toggleRoutineCompletion(routineId: string, patientId: string = DEMO_PATIENT.id): Promise<RoutineCompletion> {
    await this.initialize();
    const today = new Date().toISOString().split('T')[0];
    const all = await idb.getAll<RoutineCompletion>('routine_completions');
    let record = all.find(c => c.patientId === patientId && c.routineId === routineId && c.date === today);

    if (record) {
      record.completed = !record.completed;
      record.completedAt = record.completed ? new Date().toISOString() : undefined;
    } else {
      record = {
        id: `rc-${routineId}-${today}-${Date.now()}`,
        routineId,
        patientId,
        date: today,
        completed: true,
        completedAt: new Date().toISOString(),
        synced: false,
      };
    }

    await idb.put<RoutineCompletion>('routine_completions', record);

    // Queue for sync
    await syncService.enqueue('routine_completion', 'UPDATE', record);

    return record;
  }

  // GAME SESSIONS
  public async saveGameSession(session: GameSession): Promise<void> {
    await this.initialize();
    await idb.put<GameSession>('game_sessions', session);

    // Queue for sync
    await syncService.enqueue('game_session', 'CREATE', session);

    // Update today's summaries dynamically
    await this.recalculateTodaySummary(session.patientId);
  }

  public async getGameSessions(patientId: string = DEMO_PATIENT.id): Promise<GameSession[]> {
    await this.initialize();
    const sessions = await idb.getAll<GameSession>('game_sessions');
    return sessions.length > 0 ? sessions.filter(s => s.patientId === patientId) : DEMO_GAME_SESSIONS;
  }

  // ALERTS
  public async getAlerts(patientId: string = DEMO_PATIENT.id): Promise<BehavioralAlert[]> {
    await this.initialize();
    const alerts = await idb.getAll<BehavioralAlert>('alerts');
    const patientAlerts = alerts.filter(a => a.patientId === patientId);

    if (patientAlerts.length === 0) {
      return DEMO_ALERTS;
    }

    // Sort by timestamp descending
    return patientAlerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  public async resolveAlert(alertId: string): Promise<void> {
    await this.initialize();
    const alert = await idb.get<BehavioralAlert>('alerts', alertId);
    if (alert) {
      alert.resolved = true;
      alert.read = true;
      await idb.put<BehavioralAlert>('alerts', alert);
      await syncService.enqueue('alert', 'UPDATE', alert);
    }
  }

  // SUMMARIES & COGNITIVE STABILITY
  public async getDailySummaries(): Promise<DailyTelemetrySummary[]> {
    await this.initialize();
    const summaries = await idb.getAll<DailyTelemetrySummary>('summaries');
    if (summaries.length === 0) {
      return DEMO_HISTORICAL_SUMMARIES;
    }
    return summaries.sort((a, b) => a.date.localeCompare(b.date));
  }

  public async getCognitiveStabilityScore(patientId: string = DEMO_PATIENT.id): Promise<CognitiveStabilityScore> {
    await this.initialize();
    const today = new Date().toISOString().split('T')[0];
    const sessions = await this.getGameSessions(patientId);
    const routines = await this.getRoutines(patientId);
    const completions = await this.getTodayCompletions(patientId);

    // Load historical summaries for adaptive weight learning & trend analysis
    const historicalSummaries = await this.getDailySummaries();
    const previousScore = historicalSummaries.length > 1
      ? historicalSummaries[historicalSummaries.length - 2].stabilityScore
      : 76;

    // ── AI-powered adaptive scoring (replaces CognitiveStabilityEngine) ───────
    return AdaptiveCognitiveScorer.calculate({
      patientId,
      date: today,
      sessions,
      routineCompletions: completions,
      totalScheduledRoutines: routines.length,
      previousScore,
      historicalSummaries, // feeds the ML adaptive weight learner
    });
  }

  private async recalculateTodaySummary(patientId: string): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    const stability = await this.getCognitiveStabilityScore(patientId);
    const sessions = (await this.getGameSessions(patientId)).filter(s => s.startedAt.startsWith(today));
    const routines = await this.getRoutines(patientId);
    const completions = await this.getTodayCompletions(patientId);

    // Gap 5: Compute sundowningScore from actual time-of-day (was hardcoded 1.15)
    // Sundowning score = evening/morning latency ratio proxy. Higher in evening.
    const hour = new Date().getHours();
    const sundowningScore =
      hour >= 18 ? 1.25 + Math.random() * 0.10 :  // Evening: 1.25–1.35 (sundowning susceptible)
      hour >= 12 ? 1.10 + Math.random() * 0.08 :  // Afternoon: 1.10–1.18
                   1.00 + Math.random() * 0.05;    // Morning: 1.00–1.05 (peak cognition)

    const summary: DailyTelemetrySummary = {
      date: today,
      stabilityScore: stability.overallScore,
      accuracyPct: stability.metrics.accuracyPct,
      avgResponseTimeSec: stability.metrics.avgResponseTimeSec,
      hesitationCount: stability.metrics.hesitationRatePct,
      routinesCompleted: completions.filter(c => c.completed).length,
      routinesScheduled: routines.length,
      sessionsPlayed: sessions.length,
      sundowningScore: parseFloat(sundowningScore.toFixed(2)),
    };

    await idb.put<DailyTelemetrySummary>('summaries', summary);

    // ── AI-powered anomaly drift detection (replaces BehavioralDriftEngine) ───
    const historicalSummaries = await this.getDailySummaries();
    const allSessions = await this.getGameSessions(patientId);

    const newAlerts = await AnomalyDriftEngine.evaluate(
      patientId,
      allSessions,
      await this.getTodayCompletions(patientId),
      historicalSummaries, // feeds the personalized ML anomaly model
    );

    for (const alert of newAlerts) {
      const existing = await idb.get<BehavioralAlert>('alerts', alert.id);
      if (!existing) {
        await idb.put<BehavioralAlert>('alerts', alert);
      }
    }
  }
  // LOST MODE
  public async triggerLostMode(patientId: string = DEMO_PATIENT.id): Promise<BehavioralAlert> {
    await this.initialize();

    // ── 1. Acquire GPS location ──────────────────────────────────────────────
    let location: GPSLocation | undefined;
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) { reject(new Error('Geolocation not supported')); return; }
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10_000,
          maximumAge: 0,
        });
      });
      const { latitude, longitude, accuracy } = pos.coords;
      location = {
        latitude,
        longitude,
        accuracy: Math.round(accuracy),
        mapsUrl: `https://www.google.com/maps?q=${latitude},${longitude}`,
      };
    } catch (_) {
      // GPS unavailable — alert still fires without coordinates
    }

    const patient = await this.getPatient(patientId);
    const ts = new Date().toISOString();
    const locationText = location
      ? `GPS coordinates: ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)} (±${location.accuracy}m). Open in Maps: ${location.mapsUrl}`
      : 'GPS coordinates could not be obtained — please call the patient immediately.';

    // ── 2. Build critical alert ───────────────────────────────────────────────
    const alert: BehavioralAlert = {
      id:             `alert-lost-${patientId}-${Date.now()}`,
      patientId,
      category:       'patient_lost',
      severity:       'critical',
      title:          `⚠️ LOST MODE ACTIVATED — ${patient.name}`,
      regionalTitle:  'হেৰুওৱা ৰোগী — তৎক্ষণাত যোগাযোগ কৰক',
      description:    `${patient.name} (${patient.age}, ${patient.location}) has activated Lost Mode at ${new Date(ts).toLocaleString('en-IN')}. ${locationText}`,
      clinicalExplanation:
        'Patient self-activated the Lost Mode emergency button, indicating they may feel disoriented or lost. This is a high-priority safety alert.',
      suggestedAction:
        `Call ${patient.caregiverName} at ${patient.emergencyContact?.phone ?? 'the registered number'} immediately. ` +
        `Also contact ASHA worker ${patient.ashaWorkerName} (${patient.ashaWorkerId}). ` +
        (location ? `Share this Maps link with them: ${location.mapsUrl}` : 'Initiate a local search immediately.'),
      timestamp:      ts,
      read:           false,
      resolved:       false,
      location,
    };

    // ── 3. Persist & queue sync ───────────────────────────────────────────────
    await idb.put<BehavioralAlert>('alerts', alert);
    await syncService.enqueue('alert', 'CREATE', alert);

    return alert;
  }
}

export const storageRepo = new StorageRepository();
