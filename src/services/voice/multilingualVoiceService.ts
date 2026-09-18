/**
 * Multilingual Voice AI Service
 * ─────────────────────────────────────────────────────────────────────────────
 * Replaces the basic browser SpeechSynthesis wrapper in speechSynthesisService.ts
 * with a full multilingual voice intelligence layer supporting:
 *
 * 1. Language-aware TTS — selects correct voice for Assamese (as), Bengali-
 *    script Assamese (phonetic), and English (en) based on Patient.primaryLanguage
 * 2. Structured phonetic phrase library — 40+ pre-built culturally appropriate
 *    prompts in English and Assamese phonetics for routines, games, and greetings
 * 3. Speech-to-Text (STT) voice command recognition via browser SpeechRecognition
 *    API — the elder can say "done", "yes", "khalo" etc. to confirm routines
 * 4. Intent classification — maps recognized transcripts to structured intents
 *    (confirm / deny / repeat / help) with multilingual keyword matching
 *
 * Backward-compatible: exports `speechService` singleton with same speak() API.
 * New capabilities exposed via `multilingualVoiceService` named export.
 */

import { SupportedLanguage, VoiceCommandResult, PhoneticPhraseEntry } from '../../types/ai';

// ─── Phonetic Phrase Library ─────────────────────────────────────────────────
// Romanized Assamese phonetics are used for TTS since browser engines cannot
// natively render Assamese script with correct prosody.
const PHRASE_LIBRARY: PhoneticPhraseEntry[] = [
  // Greetings
  { key: 'morning_greeting',   en: 'Good morning! How are you feeling today?',              as: 'Subho praata! Aapuni aaji kemon aase?',           mizo: 'Zingkia lawm! I tih theih dan chu?' },
  { key: 'afternoon_greeting', en: 'Good afternoon! Time for some activities.',             as: 'Praata khabar khoi nelonu? Aaji kichi khaibor logot bosak.',  mizo: 'Chhun chhuah lawm! Kaltlang hma kan nei ang.' },
  { key: 'evening_greeting',   en: 'Good evening! Let us relax together.',                  as: 'Saandha bhal hok! Ehon ekebet bishram loa jaau.',   mizo: 'Zanlai tha rawh! Kawm kan la ang.' },

  // Routine prompts
  { key: 'morning_tea',        en: 'Good morning! Have you had your morning tea?',          as: 'Subho prataba! Aapuni praatar chah khailene?',      mizo: 'Zingkia lawm! I zingkia te in tawh a ni em?' },
  { key: 'medicine_reminder',  en: 'Time for your medicine. Please take it with water.',    as: 'Dawai khaabar somoi hoise. Paani logot khai loa.',   mizo: 'I siam dan inpe. Tui nena la rawh.' },
  { key: 'hydration_prompt',   en: 'Please drink some water. Staying hydrated is important.',as: 'Ektu paani khai loa. Jal pawaabot thakak darakaari.',mizo: 'Tui in la rawh. Tui in that a tlak a.' },
  { key: 'routine_complete',   en: 'Wonderful! You have completed your routine.',           as: 'Bhal paisi! Aapuni routine shesh korisu.',            mizo: 'Tha hle! I routine i nei tawh.' },
  { key: 'meal_reminder',      en: 'Time for your meal. Eat well and stay healthy.',        as: 'Khabar khaabar somoi hoise. Bhal khai sujog thakiba.',mizo: 'Ei hun a ni. Tha takin in rawh.' },
  { key: 'exercise_prompt',    en: 'A short walk or gentle stretching will help you feel better.',as: 'Ektu moraa mori kora jaak. Sujog thakibo.',       mizo: 'Tlawmngaihna hnathawh tihna tha ang.' },
  { key: 'appointment_remind', en: 'You have a doctor appointment today. Your caregiver will accompany you.',as: 'Aaji daktar appointment ase. Dhekar lok sathey jaibo.',mizo: 'Ni tin chuan Doctor hnenah kal i tum.' },

  // Game instructions
  { key: 'game_intro',         en: 'Welcome to Smriti Xorani, your memory garden. Let us begin!',   as: 'Smriti Xorani-te aapunaak swagat. Ebar aarombh koribo!',   mizo: 'Smriti Xorani-ah i ro lang che. Tan tan la!' },
  { key: 'game_instruction',   en: 'Look at the picture carefully and touch the matching card.',    as: 'Chobikhon bhal kori choa. Milaa card-khon chui deo.',       mizo: 'Chanchin lo kal a hmang a, card a hmang rawh.' },
  { key: 'game_correct',       en: 'Excellent! That is correct!',                                  as: 'Khub bhal! Sothik hoise!',                                  mizo: 'Tha hle! Dik tak!' },
  { key: 'game_assisted',      en: 'No worries! The glowing card is the right one. You can do it!',as: 'Chintaa nai! Jilmil kora card-ta sothik. Aapuni paarbey!',   mizo: 'Phurrit suh! Lei lei card-ah chhuk rawh. I tih theih ang!' },
  { key: 'game_level_up',      en: 'You are doing so well! Let us try something slightly more interesting.',as: 'Aapuni khub bhal korisen! Ektu interesting kori dekhaa jaak.',mizo: 'Tha tak i ti! Hnuaia hnuai deuh zawk a tihlan ang.' },
  { key: 'game_level_down',    en: 'Let us make it a little easier. You are doing great.',         as: 'Ektu shohoj kori dei. Aapuni bhal kortesen!',               mizo: 'Chhuahphah deuh lo se. I tih tha tak!' },
  { key: 'game_complete',      en: 'Wonderful session! You did beautifully today.',                as: 'Oshadharon session! Aapuni aaji khub sundar korisen.',       mizo: 'Session tha hlein i nei! Ni tin chuan tha tak i ti.' },

  // Cultural acknowledgment
  { key: 'bihu_greeting',      en: 'May this Bihu bring you joy and warm memories.',              as: 'Ei Bihu aapunar logot aananda aru usman smriti anok.',       mizo: 'Bihu hian lawmawm hna siam se.' },
  { key: 'rhino_motif',        en: 'Do you remember the Great One-Horned Rhinoceros of Kaziranga?',as: 'Aapuni Kaziranga-r Eshingiya Gorh-r kotha monek koribo paaribo?',mizo: 'Kaziranga Rhino i hre em?' },

  // Help and repeat
  { key: 'help_prompt',        en: 'I am here to help. Shall I repeat the instruction?',          as: 'Aami iyatey aasi. Instruction aabaar bolim nee?',            mizo: 'Ka bo ang che. A sawi dan dang zawng ang em?' },
  { key: 'repeat_prompt',      en: 'Let me say that again for you.',                              as: 'Aabaar ektu bolte pari.',                                    mizo: 'Sawi leh dawn ila.' },
];

const PHRASE_MAP: Record<string, PhoneticPhraseEntry> =
  Object.fromEntries(PHRASE_LIBRARY.map(p => [p.key, p]));

// ─── Intent keyword dictionary (multilingual) ─────────────────────────────────
const CONFIRM_KEYWORDS  = ['yes', 'done', 'ok', 'okay', 'haan', 'ha', 'khailou', 'khalo', 'khainu', 'korisu', 'complete', 'hoise', 'thik'];
const DENY_KEYWORDS     = ['no', 'nai', 'nope', 'naai', 'na', 'nahi', 'nai khainu'];
const REPEAT_KEYWORDS   = ['repeat', 'again', 'aabaar', 'dobara', 'another', 'ki bolise', 'ki'];
const HELP_KEYWORDS     = ['help', 'sahaayata', 'help koro', 'bujha nai', 'dont understand', 'confused'];

function classifyIntent(transcript: string): VoiceCommandResult['intent'] {
  const t = transcript.toLowerCase().trim();
  if (CONFIRM_KEYWORDS.some(k => t.includes(k)))  return 'confirm';
  if (DENY_KEYWORDS.some(k => t.includes(k)))     return 'deny';
  if (REPEAT_KEYWORDS.some(k => t.includes(k)))   return 'repeat';
  if (HELP_KEYWORDS.some(k => t.includes(k)))     return 'help';
  return 'unknown';
}

// ─── Voice selection (language-aware) ────────────────────────────────────────
function selectVoice(lang: SupportedLanguage): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();

  // Priority order for each language
  const priorities: Record<SupportedLanguage, Array<(v: SpeechSynthesisVoice) => boolean>> = {
    as: [
      v => v.lang === 'as-IN',
      v => v.lang === 'bn-IN',                          // Bengali — closest to Assamese
      v => v.lang.startsWith('en-IN') || v.name.includes('India'),
      v => v.lang.startsWith('en'),
    ],
    mizo: [
      v => v.lang.startsWith('en-IN') || v.name.includes('India'),
      v => v.lang.startsWith('en'),
    ],
    en: [
      v => v.lang === 'en-IN',
      v => v.name.includes('India'),
      v => v.lang.startsWith('en-IN'),
      v => v.lang.startsWith('en'),
    ],
  };

  for (const matcher of (priorities[lang] || priorities.en)) {
    const found = voices.find(matcher);
    if (found) return found;
  }
  return null;
}

// ─── Speech Recognition wrapper ───────────────────────────────────────────────
declare class SpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror:  ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend:    (() => void) | null;
}

declare interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

declare interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

declare interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

declare interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

declare interface SpeechRecognitionErrorEvent {
  error: string;
}

function getSpeechRecognition(): typeof SpeechRecognition | null {
  if (typeof window === 'undefined') return null;
  return (window as any).SpeechRecognition ||
         (window as any).webkitSpeechRecognition ||
         null;
}

// ─── Main Service ─────────────────────────────────────────────────────────────
class MultilingualVoiceService {
  private isSpeakingState = false;
  private currentLanguage: SupportedLanguage = 'en';
  private onStateChangeListeners: Array<(isSpeaking: boolean) => void> = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => { /* voices ready */ };
    }
  }

  // ─── Language Configuration ─────────────────────────────────────────────────
  public setLanguage(lang: SupportedLanguage): void {
    this.currentLanguage = lang;
  }

  public getLanguage(): SupportedLanguage {
    return this.currentLanguage;
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public isSpeaking(): boolean {
    return this.isSpeakingState;
  }

  public subscribeState(listener: (isSpeaking: boolean) => void): () => void {
    this.onStateChangeListeners.push(listener);
    return () => {
      this.onStateChangeListeners = this.onStateChangeListeners.filter(l => l !== listener);
    };
  }

  private setSpeaking(state: boolean): void {
    this.isSpeakingState = state;
    this.onStateChangeListeners.forEach(l => l(state));
  }

  public stop(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
      this.setSpeaking(false);
    }
  }

  // ─── Core speak() — backward compatible with old speechService.speak() ──────
  public speak(text: string, onEnd?: () => void, lang?: SupportedLanguage): void {
    if (!this.isSupported()) {
      console.warn('[MultilingualVoice] Speech synthesis not supported.');
      onEnd?.();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    // Measured cadence for elderly listeners (preserved from original service)
    utterance.rate   = 0.85;
    utterance.pitch  = 1.0;
    utterance.volume = 1.0;

    // Language-aware voice selection
    const selectedLang = lang ?? this.currentLanguage;
    const voice = selectVoice(selectedLang);
    if (voice) utterance.voice = voice;

    utterance.onstart = () => this.setSpeaking(true);
    utterance.onend   = () => { this.setSpeaking(false); onEnd?.(); };
    utterance.onerror = (e) => {
      console.warn('[MultilingualVoice] Speech error:', e);
      this.setSpeaking(false);
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }

  // ─── Speak a structured phrase by key ────────────────────────────────────────
  public speakPhrase(
    phraseKey: string,
    onEnd?: () => void,
    langOverride?: SupportedLanguage,
  ): void {
    const phrase = PHRASE_MAP[phraseKey];
    if (!phrase) {
      console.warn(`[MultilingualVoice] Unknown phrase key: ${phraseKey}`);
      onEnd?.();
      return;
    }
    const lang = langOverride ?? this.currentLanguage;
    const text = phrase[lang] ?? phrase.en;
    this.speak(text, onEnd, lang);
  }

  // ─── Build a contextual routine prompt in the patient's language ──────────
  public buildRoutinePrompt(routineVoicePrompt: string, regionalPrompt: string): string {
    if (this.currentLanguage === 'as') return regionalPrompt || routineVoicePrompt;
    return routineVoicePrompt;
  }

  // ─── Voice Command Recognition (Speech-to-Text) ───────────────────────────
  public recognizeCommand(
    timeoutMs = 5000,
    langOverride?: SupportedLanguage,
  ): Promise<VoiceCommandResult> {
    return new Promise((resolve) => {
      const SR = getSpeechRecognition();

      if (!SR) {
        console.warn('[MultilingualVoice] SpeechRecognition not supported on this browser.');
        resolve({ transcript: '', intent: 'unknown', confidence: 0, language: this.currentLanguage });
        return;
      }

      const recognition = new SR();
      const lang = langOverride ?? this.currentLanguage;

      // Set recognition language
      const langCodeMap: Record<SupportedLanguage, string> = {
        en:   'en-IN',
        as:   'as-IN',
        mizo: 'en-IN', // Mizo not supported by most browsers; fall back to English
      };
      recognition.lang          = langCodeMap[lang] ?? 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;

      let resolved = false;

      const finish = (result: VoiceCommandResult) => {
        if (!resolved) {
          resolved = true;
          recognition.stop();
          resolve(result);
        }
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const best = event.results[0]?.[0];
        const transcript  = best?.transcript ?? '';
        const confidence  = best?.confidence ?? 0;
        const intent      = classifyIntent(transcript);
        finish({ transcript, intent, confidence, language: lang });
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.warn('[MultilingualVoice] STT error:', event.error);
        finish({ transcript: '', intent: 'unknown', confidence: 0, language: lang });
      };

      recognition.onend = () => {
        finish({ transcript: '', intent: 'unknown', confidence: 0, language: lang });
      };

      // Auto-stop after timeout
      setTimeout(() => {
        finish({ transcript: '', intent: 'unknown', confidence: 0, language: lang });
      }, timeoutMs);

      try {
        recognition.start();
      } catch (err) {
        console.warn('[MultilingualVoice] Recognition start failed:', err);
        finish({ transcript: '', intent: 'unknown', confidence: 0, language: lang });
      }
    });
  }

  // ─── Utility: get all available phrase keys ────────────────────────────────
  public getPhraseKeys(): string[] {
    return PHRASE_LIBRARY.map(p => p.key);
  }

  public isSpeechRecognitionSupported(): boolean {
    return getSpeechRecognition() !== null;
  }
}

// ─── Singleton exports ────────────────────────────────────────────────────────
export const multilingualVoiceService = new MultilingualVoiceService();

/**
 * Backward-compatible export alias — existing code that imports `speechService`
 * from the old speechSynthesisService.ts will work identically after updating
 * the import path to this file.
 */
export const speechService = multilingualVoiceService;
