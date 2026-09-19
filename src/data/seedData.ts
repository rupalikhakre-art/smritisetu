import { Patient, Caregiver } from '../types/patient';
import { RoutineItem, RoutineCompletion } from '../types/routine';
import { GameSession } from '../types/game';
import { BehavioralAlert } from '../types/alerts';
import { DailyTelemetrySummary } from '../types/telemetry';

export const DEMO_PATIENT: Patient = {
  id: 'pat-ananya-devi',
  name: 'Ananya Devi',
  regionalName: 'অনন্যা দেৱী',
  age: 72,
  gender: 'female',
  primaryLanguage: 'as',
  location: 'Silpukhuri, Guwahati, Assam',
  phcCenter: 'Kamrup Metropolitan PHC #12',
  abhaId: '91-8842-1024-9912',
  caregiverId: 'cg-bikram-baruah',
  caregiverName: 'Bikram Baruah (Son)',
  ashaWorkerName: 'Junmoni Saikia',
  ashaWorkerId: 'AS-KAM-402',
  emergencyContact: {
    name: 'Bikram Baruah',
    relation: 'Son (Lives nearby)',
    phone: '+91 94350 12345',
  },
  notes: 'Mild cognitive impairment observed past 6 months. Strongly responds to Muga silk memories and traditional Bihu folklore. Morning person.',
  createdAt: '2026-08-01T00:00:00.000Z',
};

export const DEMO_CAREGIVER: Caregiver = {
  id: 'cg-bikram-baruah',
  name: 'Bikram Baruah',
  relation: 'Son',
  phone: '+91 94350 12345',
  email: 'bikram.baruah@assamgov.in',
  patientId: 'pat-ananya-devi',
};

export const DEMO_ROUTINES: RoutineItem[] = [
  {
    id: 'rt-morning-tea',
    patientId: 'pat-ananya-devi',
    title: 'Morning Ginger Assam Tea',
    regionalTitle: 'পুৱাৰ আদা দিয়া লাল চাহ',
    category: 'tea',
    scheduledTime: '07:30 AM',
    timeOfDay: 'morning',
    icon: 'Coffee',
    voicePrompt: 'Good morning Ananya Baideo. Enjoy your warm cup of ginger Assam tea.',
    voicePromptRegional: 'নমস্কাৰ অনন্যা বাইদেউ। পুৱাৰ গৰম আদা চাহ কাপ গ্ৰহণ কৰক।',
  },
  {
    id: 'rt-morning-meds',
    patientId: 'pat-ananya-devi',
    title: 'Morning BP & Memory Tablet',
    regionalTitle: 'পুৱাৰ প্ৰেচাৰ আৰু স্মৃতিৰ ঔষধ',
    category: 'medication',
    scheduledTime: '08:30 AM',
    timeOfDay: 'morning',
    icon: 'Pill',
    voicePrompt: 'It is time for your morning tablet with a glass of lukewarm water.',
    voicePromptRegional: 'পুৱাৰ ঔষধ খোৱাৰ সময় হৈছে। পানীৰে ঔষধটো খাই লওক।',
  },
  {
    id: 'rt-hydration-afternoon',
    patientId: 'pat-ananya-devi',
    title: 'Afternoon Fresh Water Hydration',
    regionalTitle: 'দুপৰীয়াৰ এগিলাচ পানী',
    category: 'hydration',
    scheduledTime: '01:30 PM',
    timeOfDay: 'afternoon',
    icon: 'Droplets',
    voicePrompt: 'Drink a full glass of fresh water to keep your body hydrated.',
    voicePromptRegional: 'শৰীৰ সুস্থ ৰাখিবলৈ এগিলাচ পৰিষ্কাৰ পানী খাওক।',
  },
  {
    id: 'rt-memory-game',
    patientId: 'pat-ananya-devi',
    title: 'Smriti Xorani Cultural Exercise',
    regionalTitle: 'স্মৃতি সোঁৱৰণি সাংস্কৃতিক খেল',
    category: 'memory',
    scheduledTime: '04:30 PM',
    timeOfDay: 'afternoon',
    icon: 'Brain',
    voicePrompt: 'Let us practice Smriti Xorani and recall our lovely Muga silk and Majuli masks.',
    voicePromptRegional: 'আহক স্মৃতি সোঁৱৰণি খেলি মুগা ৰেচম আৰু মাজুলীৰ মুখাসমূহ মনত পেলাওঁ।',
  },
  {
    id: 'rt-evening-calm',
    patientId: 'pat-ananya-devi',
    title: 'Evening Warm Milk & Gentle Walk',
    regionalTitle: 'সন্ধ্যাৰ কুহুমীয়া গাখীৰ আৰু জিৰণি',
    category: 'tea',
    scheduledTime: '07:30 PM',
    timeOfDay: 'evening',
    icon: 'Moon',
    voicePrompt: 'Evening has arrived. Sip warm milk and listen to peaceful sounds.',
    voicePromptRegional: 'সন্ধ্যা নামি আহিল। অলপ কুহুমীয়া গাখীৰ খাই শান্ত মনেৰে বিশ্ৰাম লওক।',
  },
];

// Helper to generate ISO dates for past N days
const getPastDateStr = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const DEMO_ROUTINE_COMPLETIONS: RoutineCompletion[] = [
  // Today
  { id: 'rc-today-1', routineId: 'rt-morning-tea', patientId: 'pat-ananya-devi', date: getPastDateStr(0), completed: true, completedAt: `${getPastDateStr(0)}T07:42:00.000Z`, synced: true },
  { id: 'rc-today-2', routineId: 'rt-morning-meds', patientId: 'pat-ananya-devi', date: getPastDateStr(0), completed: true, completedAt: `${getPastDateStr(0)}T08:35:00.000Z`, synced: true },
  { id: 'rc-today-3', routineId: 'rt-hydration-afternoon', patientId: 'pat-ananya-devi', date: getPastDateStr(0), completed: true, completedAt: `${getPastDateStr(0)}T13:40:00.000Z`, synced: true },
  { id: 'rc-today-4', routineId: 'rt-memory-game', patientId: 'pat-ananya-devi', date: getPastDateStr(0), completed: false, synced: true },
  { id: 'rc-today-5', routineId: 'rt-evening-calm', patientId: 'pat-ananya-devi', date: getPastDateStr(0), completed: false, synced: true },

  // Yesterday (Day -1)
  { id: 'rc-day1-1', routineId: 'rt-morning-tea', patientId: 'pat-ananya-devi', date: getPastDateStr(1), completed: true, completedAt: `${getPastDateStr(1)}T07:35:00.000Z`, synced: true },
  { id: 'rc-day1-2', routineId: 'rt-morning-meds', patientId: 'pat-ananya-devi', date: getPastDateStr(1), completed: true, completedAt: `${getPastDateStr(1)}T08:40:00.000Z`, synced: true },
  { id: 'rc-day1-3', routineId: 'rt-hydration-afternoon', patientId: 'pat-ananya-devi', date: getPastDateStr(1), completed: true, completedAt: `${getPastDateStr(1)}T14:10:00.000Z`, synced: true },
  { id: 'rc-day1-4', routineId: 'rt-memory-game', patientId: 'pat-ananya-devi', date: getPastDateStr(1), completed: true, completedAt: `${getPastDateStr(1)}T16:45:00.000Z`, synced: true },
  { id: 'rc-day1-5', routineId: 'rt-evening-calm', patientId: 'pat-ananya-devi', date: getPastDateStr(1), completed: true, completedAt: `${getPastDateStr(1)}T19:50:00.000Z`, synced: true },

  // Day -2
  { id: 'rc-day2-1', routineId: 'rt-morning-tea', patientId: 'pat-ananya-devi', date: getPastDateStr(2), completed: true, completedAt: `${getPastDateStr(2)}T07:30:00.000Z`, synced: true },
  { id: 'rc-day2-2', routineId: 'rt-morning-meds', patientId: 'pat-ananya-devi', date: getPastDateStr(2), completed: true, completedAt: `${getPastDateStr(2)}T08:30:00.000Z`, synced: true },
  { id: 'rc-day2-3', routineId: 'rt-hydration-afternoon', patientId: 'pat-ananya-devi', date: getPastDateStr(2), completed: true, completedAt: `${getPastDateStr(2)}T13:20:00.000Z`, synced: true },
  { id: 'rc-day2-4', routineId: 'rt-memory-game', patientId: 'pat-ananya-devi', date: getPastDateStr(2), completed: true, completedAt: `${getPastDateStr(2)}T17:10:00.000Z`, synced: true },
  { id: 'rc-day2-5', routineId: 'rt-evening-calm', patientId: 'pat-ananya-devi', date: getPastDateStr(2), completed: false, synced: true },
];

export const DEMO_HISTORICAL_SUMMARIES: DailyTelemetrySummary[] = [
  { date: getPastDateStr(6), stabilityScore: 82, accuracyPct: 88, avgResponseTimeSec: 2.6, hesitationCount: 2, routinesCompleted: 5, routinesScheduled: 5, sessionsPlayed: 2, sundowningScore: 1.08 },
  { date: getPastDateStr(5), stabilityScore: 80, accuracyPct: 86, avgResponseTimeSec: 2.7, hesitationCount: 3, routinesCompleted: 5, routinesScheduled: 5, sessionsPlayed: 2, sundowningScore: 1.12 },
  { date: getPastDateStr(4), stabilityScore: 84, accuracyPct: 90, avgResponseTimeSec: 2.5, hesitationCount: 1, routinesCompleted: 5, routinesScheduled: 5, sessionsPlayed: 3, sundowningScore: 1.05 },
  { date: getPastDateStr(3), stabilityScore: 79, accuracyPct: 84, avgResponseTimeSec: 2.9, hesitationCount: 4, routinesCompleted: 4, routinesScheduled: 5, sessionsPlayed: 2, sundowningScore: 1.18 },
  { date: getPastDateStr(2), stabilityScore: 76, accuracyPct: 82, avgResponseTimeSec: 3.2, hesitationCount: 5, routinesCompleted: 4, routinesScheduled: 5, sessionsPlayed: 2, sundowningScore: 1.38 },
  { date: getPastDateStr(1), stabilityScore: 77, accuracyPct: 85, avgResponseTimeSec: 3.0, hesitationCount: 4, routinesCompleted: 5, routinesScheduled: 5, sessionsPlayed: 2, sundowningScore: 1.42 },
  { date: getPastDateStr(0), stabilityScore: 78, accuracyPct: 86, avgResponseTimeSec: 2.8, hesitationCount: 3, routinesCompleted: 3, routinesScheduled: 5, sessionsPlayed: 1, sundowningScore: 1.15 },
];

export const DEMO_GAME_SESSIONS: GameSession[] = [
  {
    id: 'session-demo-yesterday-eve',
    patientId: 'pat-ananya-devi',
    gameType: 'smriti_xorani_match',
    difficultyLevel: 2,
    totalRounds: 5,
    correctAnswers: 4,
    assistedAnswers: 1,
    averageResponseTimeMs: 3820,
    totalHesitations: 4,
    timeOfDay: 'evening',
    startedAt: `${getPastDateStr(1)}T18:10:00.000Z`,
    completedAt: `${getPastDateStr(1)}T18:15:30.000Z`,
    synced: true,
    attempts: [
      { attemptIndex: 0, targetItemId: 'muga_silk', presentedOptionIds: ['muga_silk', 'tea_leaves', 'jaapi'], selectedItemId: 'muga_silk', isCorrect: true, responseTimeMs: 2400, hesitationCount: 0, assistanceTriggered: false, timestamp: `${getPastDateStr(1)}T18:11:00.000Z` },
      { attemptIndex: 1, targetItemId: 'kaziranga_rhino', presentedOptionIds: ['tea_leaves', 'kaziranga_rhino', 'pepa_horn'], selectedItemId: 'kaziranga_rhino', isCorrect: true, responseTimeMs: 3100, hesitationCount: 1, assistanceTriggered: false, timestamp: `${getPastDateStr(1)}T18:12:00.000Z` },
      { attemptIndex: 2, targetItemId: 'majuli_mask', presentedOptionIds: ['majuli_mask', 'dhol_drum', 'gamosa'], selectedItemId: 'dhol_drum', isCorrect: false, responseTimeMs: 5600, hesitationCount: 2, assistanceTriggered: true, timestamp: `${getPastDateStr(1)}T18:13:20.000Z` },
      { attemptIndex: 3, targetItemId: 'tea_leaves', presentedOptionIds: ['tea_leaves', 'jaapi', 'muga_silk'], selectedItemId: 'tea_leaves', isCorrect: true, responseTimeMs: 3900, hesitationCount: 1, assistanceTriggered: false, timestamp: `${getPastDateStr(1)}T18:14:15.000Z` },
      { attemptIndex: 4, targetItemId: 'gamosa', presentedOptionIds: ['gamosa', 'pepa_horn'], selectedItemId: 'gamosa', isCorrect: true, responseTimeMs: 4100, hesitationCount: 0, assistanceTriggered: false, timestamp: `${getPastDateStr(1)}T18:15:10.000Z` },
    ],
  },
  {
    id: 'session-demo-today-morning',
    patientId: 'pat-ananya-devi',
    gameType: 'smriti_xorani_match',
    difficultyLevel: 2,
    totalRounds: 5,
    correctAnswers: 5,
    assistedAnswers: 0,
    averageResponseTimeMs: 2540,
    totalHesitations: 1,
    timeOfDay: 'morning',
    startedAt: `${getPastDateStr(0)}T10:15:00.000Z`,
    completedAt: `${getPastDateStr(0)}T10:19:10.000Z`,
    synced: true,
    attempts: [
      { attemptIndex: 0, targetItemId: 'tea_leaves', presentedOptionIds: ['tea_leaves', 'muga_silk', 'jaapi'], selectedItemId: 'tea_leaves', isCorrect: true, responseTimeMs: 2100, hesitationCount: 0, assistanceTriggered: false, timestamp: `${getPastDateStr(0)}T10:15:30.000Z` },
      { attemptIndex: 1, targetItemId: 'muga_silk', presentedOptionIds: ['majuli_mask', 'muga_silk', 'kaziranga_rhino'], selectedItemId: 'muga_silk', isCorrect: true, responseTimeMs: 2350, hesitationCount: 0, assistanceTriggered: false, timestamp: `${getPastDateStr(0)}T10:16:20.000Z` },
      { attemptIndex: 2, targetItemId: 'kaziranga_rhino', presentedOptionIds: ['kaziranga_rhino', 'gamosa', 'dhol_drum'], selectedItemId: 'kaziranga_rhino', isCorrect: true, responseTimeMs: 2700, hesitationCount: 0, assistanceTriggered: false, timestamp: `${getPastDateStr(0)}T10:17:10.000Z` },
      { attemptIndex: 3, targetItemId: 'jaapi', presentedOptionIds: ['pepa_horn', 'jaapi', 'tea_leaves'], selectedItemId: 'jaapi', isCorrect: true, responseTimeMs: 2850, hesitationCount: 1, assistanceTriggered: false, timestamp: `${getPastDateStr(0)}T10:18:05.000Z` },
      { attemptIndex: 4, targetItemId: 'majuli_mask', presentedOptionIds: ['majuli_mask', 'dhol_drum'], selectedItemId: 'majuli_mask', isCorrect: true, responseTimeMs: 2700, hesitationCount: 0, assistanceTriggered: false, timestamp: `${getPastDateStr(0)}T10:18:55.000Z` },
    ],
  },
];

export const DEMO_ALERTS: BehavioralAlert[] = [
  {
    id: 'alert-demo-sundown',
    patientId: 'pat-ananya-devi',
    category: 'sundowning_drift',
    severity: 'observation_needed',
    title: 'Observed Evening Behavioral Change (Sundowning Indicator)',
    regionalTitle: 'সন্ধ্যা সময়ৰ আচৰণ পৰিৱৰ্তন পৰ্যবেক্ষণ',
    description: 'Average interaction response latency rose by 42% between 17:30 and 19:00 yesterday (3.8s evening vs 2.5s morning). Hesitation frequency increased during Majuli mask identification.',
    clinicalExplanation: 'Late-day cognitive fatigue (sundowning) frequently occurs in mild cognitive impairment. This is an observational metric designed for caregivers and does not represent an acute medical emergency.',
    suggestedAction: 'Ensure warm ambient lighting throughout the residence before dusk. Offer familiar Assam ginger tea and play gentle flute/chime folk tunes to promote orientation and comfort.',
    timestamp: `${getPastDateStr(1)}T19:15:00.000Z`,
    read: false,
    resolved: false,
  },
  {
    id: 'alert-demo-routine',
    patientId: 'pat-ananya-devi',
    category: 'routine_lapse',
    severity: 'info',
    title: 'Routine Consistency: Hydration Time Drift',
    regionalTitle: 'পানী খোৱাৰ সময়ৰ পাৰ্থক্য',
    description: 'Afternoon hydration checklist was confirmed at 14:10 PM yesterday, approximately 40 minutes after the usual schedule.',
    clinicalExplanation: 'Mild variation in daily routine timing is common. Adequate water intake is essential for maintaining elderly cognitive clarity.',
    suggestedAction: 'Gently remind Ananya Devi to keep a water flask near her seating area.',
    timestamp: `${getPastDateStr(1)}T14:30:00.000Z`,
    read: true,
    resolved: true,
  },
];

export interface CommunityMember {
  id: string;
  name: string;
  regionalName: string;
  initials: string;
  location: string;
  currentActivity: string;
  activityIcon: string; // emoji
  isActive: boolean;
  avatarColor: string; // tailwind gradient classes
  streakDays: number;
  cheersCount: number;
  badge: string;
  badgeTitle: string;
}

export const DEMO_COMMUNITY_MEMBERS: CommunityMember[] = [
  {
    id: 'cm-2',
    name: 'Padmini Kalita',
    regionalName: 'পদ্মিনী কলিতা',
    initials: 'PK',
    location: 'Uzanbazar, Guwahati',
    currentActivity: 'Playing Smriti Xorani',
    activityIcon: '🧠',
    isActive: true,
    avatarColor: 'from-purple-400 to-purple-600',
    streakDays: 12,
    cheersCount: 28,
    badge: '🏵️',
    badgeTitle: 'Majuli Silk Champion',
  },
  {
    id: 'cm-6',
    name: 'Bina Goswami',
    regionalName: 'বিনা গোস্বামী',
    initials: 'BG',
    location: 'Panbazar, Guwahati',
    currentActivity: 'Hydration Reminder',
    activityIcon: '💧',
    isActive: false,
    avatarColor: 'from-teal-400 to-teal-600',
    streakDays: 9,
    cheersCount: 21,
    badge: '🪔',
    badgeTitle: 'Morning Light',
  },
  {
    id: 'cm-1',
    name: 'Hemanta Bora',
    regionalName: 'হেমন্ত বৰা',
    initials: 'HB',
    location: 'Silpukhuri, Guwahati',
    currentActivity: 'Having Ginger Tea',
    activityIcon: '☕',
    isActive: true,
    avatarColor: 'from-emerald-400 to-emerald-600',
    streakDays: 8,
    cheersCount: 19,
    badge: '🪔',
    badgeTitle: 'Consistency Master',
  },
  {
    id: 'cm-5',
    name: 'Mohan Saikia',
    regionalName: 'মোহন শইকীয়া',
    initials: 'MS',
    location: 'Dispur, Guwahati',
    currentActivity: 'Listening to Bihu Songs',
    activityIcon: '🎵',
    isActive: true,
    avatarColor: 'from-rose-400 to-rose-600',
    streakDays: 6,
    cheersCount: 14,
    badge: '🪔',
    badgeTitle: 'Folk Enthusiast',
  },
  {
    id: 'cm-3',
    name: 'Ratul Hazarika',
    regionalName: 'ৰাতুল হাজৰিকা',
    initials: 'RH',
    location: 'Paltan Bazaar, Guwahati',
    currentActivity: 'Taking Medication',
    activityIcon: '💊',
    isActive: true,
    avatarColor: 'from-sky-400 to-sky-600',
    streakDays: 5,
    cheersCount: 16,
    badge: '🌱',
    badgeTitle: 'Gentle Focus',
  },
  {
    id: 'cm-4',
    name: 'Jyotirmoyee Das',
    regionalName: 'জ্যোতিৰ্ময়ী দাস',
    initials: 'JD',
    location: 'Chandmari, Guwahati',
    currentActivity: 'Evening Walk',
    activityIcon: '🚶‍♀️',
    isActive: false,
    avatarColor: 'from-amber-400 to-amber-600',
    streakDays: 4,
    cheersCount: 11,
    badge: '🌱',
    badgeTitle: 'Careful Walker',
  },
];

