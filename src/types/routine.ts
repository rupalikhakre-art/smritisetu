export type RoutineCategory = 'tea' | 'medication' | 'hydration' | 'exercise' | 'memory';

export interface RoutineItem {
  id: string;
  patientId: string;
  title: string;
  regionalTitle: string;
  category: RoutineCategory;
  scheduledTime: string; // e.g. "08:00 AM"
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  icon: string;
  voicePrompt: string;
  voicePromptRegional: string;
}

export interface RoutineCompletion {
  id: string;
  routineId: string;
  patientId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  completedAt?: string; // ISO timestamp
  synced: boolean;
}
