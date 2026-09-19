/**
 * familyVoiceData.ts — Demo family member profiles for Voice Recognition Game
 * ─────────────────────────────────────────────────────────────────────────────
 * In production, caregivers would upload actual voice recordings via the
 * caregiver portal. For this prototype we synthesise voices using the browser
 * Web Speech API with distinct pitch/rate/voice parameters per person,
 * making them genuinely distinguishable on most devices.
 *
 * Each member has:
 *  - A display name + regional Assamese name + relation
 *  - Avatar color + initials
 *  - 3 short spoken phrases (rotated each round)
 *  - TTS tuning (pitch, rate, preferred voice gender hint)
 */

export interface FamilyMember {
  id: string;
  name: string;
  regionalName: string;
  relation: string;
  initials: string;
  avatarGradient: string; // Tailwind gradient classes
  phrases: {
    en: string;   // English phonetic (used for TTS)
    as: string;   // Assamese display (shown after reveal)
  }[];
  tts: {
    pitch: number;  // 0.5 – 2.0
    rate: number;   // 0.6 – 1.2
    gender: 'male' | 'female';
  };
}

export const DEMO_FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: 'fm-bikram',
    name: 'Bikram Baruah',
    regionalName: 'বিক্ৰম বৰুৱা',
    relation: 'Son (পুত্ৰ)',
    initials: 'BB',
    avatarGradient: 'from-sky-400 to-sky-600',
    phrases: [
      { en: 'Maa, I am Bikram. How are you feeling today?', as: 'মা, মই বিক্ৰম। আজি কেনে লাগিছে?' },
      { en: 'Good morning Maa. Did you have your tea?',     as: 'পুৱা নমস্কাৰ মা। চাহ খাইছানে?' },
      { en: 'Maa, I will come to see you this evening.',    as: 'মা, আজি সন্ধিয়া তোমাক লগ ধৰিবলৈ আহিম।' },
    ],
    tts: { pitch: 0.9, rate: 0.85, gender: 'male' },
  },
  {
    id: 'fm-junmoni',
    name: 'Junmoni Saikia',
    regionalName: 'জুনমণি শইকীয়া',
    relation: 'ASHA Worker (স্বাস্থ্যকৰ্মী)',
    initials: 'JS',
    avatarGradient: 'from-emerald-400 to-emerald-600',
    phrases: [
      { en: 'Namaskar Ananya Baideo. I am Junmoni, your health worker.', as: 'নমস্কাৰ অনন্যা বাইদেউ। মই জুনমণি, আপোনাৰ স্বাস্থ্যকৰ্মী।' },
      { en: 'Baideo, please drink your water and take your medicine.',   as: 'বাইদেউ, পানী খাওক আৰু ঔষধ লওক।' },
      { en: 'How are you doing today Baideo? I am Junmoni calling.',     as: 'বাইদেউ, আজি কেনে আছে? মই জুনমণি মাতিছোঁ।' },
    ],
    tts: { pitch: 1.3, rate: 0.90, gender: 'female' },
  },
  {
    id: 'fm-priya',
    name: 'Priya Baruah',
    regionalName: 'প্ৰিয়া বৰুৱা',
    relation: 'Granddaughter (নাতিনী)',
    initials: 'PB',
    avatarGradient: 'from-pink-400 to-rose-500',
    phrases: [
      { en: 'Aita, it is me Priya! I missed you so much.',           as: 'আইতা, মই প্ৰিয়া! তোমাক বহুত মনত পৰিল।' },
      { en: 'Aita, I made you your favourite ginger tea. Come drink!', as: 'আইতা, তোমাৰ প্ৰিয় আদা চাহ বনালোঁ। আহা খাওঁক!' },
      { en: 'Good morning Aita! Did you sleep well last night?',      as: 'পুৱা নমস্কাৰ আইতা! কালি ৰাতি ভাল শুইছিলানে?' },
    ],
    tts: { pitch: 1.6, rate: 1.0, gender: 'female' },
  },
  {
    id: 'fm-hemanta',
    name: 'Hemanta Devi',
    regionalName: 'হেমন্ত দেৱী',
    relation: 'Neighbour & Friend (চুবুৰীয়া)',
    initials: 'HD',
    avatarGradient: 'from-amber-400 to-orange-500',
    phrases: [
      { en: 'Ananya, it is me Hemanta from next door. How are you?', as: 'অনন্যা, মই কাষৰ ঘৰৰ হেমন্ত। কেনে আছা?' },
      { en: 'Ananya, shall we sit and have tea together this afternoon?', as: 'অনন্যা, আজি দুপৰীয়া একেলগে বহি চাহ খাম নে?' },
      { en: 'Good evening Ananya. The evening is very pleasant today.', as: 'সন্ধ্যাৰ নমস্কাৰ অনন্যা। আজি সন্ধ্যাটো বৰ মনোৰম।' },
    ],
    tts: { pitch: 1.15, rate: 0.88, gender: 'female' },
  },
];

/** Returns 4 members shuffled — always include all 4 in every round */
export function getShuffledMembers(): FamilyMember[] {
  return [...DEMO_FAMILY_MEMBERS].sort(() => Math.random() - 0.5);
}

/** Pick a random phrase index (0–2) for a member */
export function randomPhraseIndex(): number {
  return Math.floor(Math.random() * 3);
}

