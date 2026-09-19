export type AlertSeverity = 'info' | 'observation_needed' | 'attention_recommended' | 'critical';

export type AlertCategory =
  | 'sundowning_drift'
  | 'hesitation_spike'
  | 'routine_lapse'
  | 'latency_prolongation'
  | 'patient_lost';

export interface GPSLocation {
  latitude: number;
  longitude: number;
  accuracy: number; // metres
  mapsUrl: string;  // Google Maps deep-link
}

export interface BehavioralAlert {
  id: string;
  patientId: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  regionalTitle?: string;
  description: string;
  clinicalExplanation: string;
  suggestedAction: string;
  timestamp: string;
  read: boolean;
  resolved: boolean;
  /** Only present for patient_lost alerts */
  location?: GPSLocation;
}
