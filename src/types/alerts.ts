export type AlertSeverity = 'info' | 'observation_needed' | 'attention_recommended';

export type AlertCategory = 
  | 'sundowning_drift'
  | 'hesitation_spike'
  | 'routine_lapse'
  | 'latency_prolongation';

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
}
