export type CulturalItemId = 
  | 'muga_silk'
  | 'tea_leaves'
  | 'majuli_mask'
  | 'kaziranga_rhino'
  | 'gamosa'
  | 'jaapi'
  | 'pepa_horn'
  | 'dhol_drum';

export interface CulturalItem {
  id: CulturalItemId;
  name: string;
  regionalName: string; // Assamese script
  phoneticName: string;
  culturalContext: string;
  category: 'textile' | 'nature' | 'art' | 'wildlife' | 'music';
  svgPath: string;
  colorScheme: {
    bg: string;
    border: string;
    accent: string;
  };
}

export interface GameAttempt {
  attemptIndex: number;
  targetItemId: CulturalItemId;
  presentedOptionIds: CulturalItemId[];
  selectedItemId: CulturalItemId;
  isCorrect: boolean;
  responseTimeMs: number;
  hesitationCount: number;
  assistanceTriggered: boolean;
  timestamp: string;
}

export interface GameSession {
  id: string;
  patientId: string;
  gameType: 'smriti_xorani_match' | 'smriti_xorani_pairs' | 'smriti_xorani_rhythm' | 'family_voice_recognition';
  difficultyLevel: 1 | 2 | 3 | 4;
  totalRounds: number;
  correctAnswers: number;
  assistedAnswers: number;
  averageResponseTimeMs: number;
  totalHesitations: number;
  attempts: GameAttempt[];
  startedAt: string;
  completedAt: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  synced: boolean;
}
