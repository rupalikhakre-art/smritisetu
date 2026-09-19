/**
 * FamilyVoiceGamePage — "Aawaj Chinibo" (Recognise the Voice)
 * ─────────────────────────────────────────────────────────────
 * Game flow per round:
 *  1. Patient taps the speaker button → hears a family member's voice (TTS)
 *  2. Four portrait cards are shown (one per family member)
 *  3. Patient taps who they think spoke
 *  4. Correct → green celebrate + streak counter grows 🔥
 *     Wrong  → gentle golden glow on correct card, streak resets to 0
 *  5. After TOTAL_ROUNDS rounds → results screen → navigate to GameResultPage
 *
 * Streak milestones: 2 = "On a roll!", 3 = "Hot streak! 🔥", 5 = "Perfect!"
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Volume2, CheckCircle2, XCircle,
  ArrowLeft, Play, Loader2, Heart, HelpCircle, Sparkles, Flame, Trophy, Zap,
} from 'lucide-react';
import { DEMO_FAMILY_MEMBERS, FamilyMember, randomPhraseIndex } from '../../../data/familyVoiceData';
import { storageRepo } from '../../../services/storage/storageRepository';
import { DEMO_PATIENT } from '../../../data/seedData';
import { GameSession, GameAttempt } from '../../../types/game';

// ─── Constants ────────────────────────────────────────────────────────────────
const TOTAL_ROUNDS = 5;

// Streak milestone definitions
const STREAK_MILESTONES: Record<number, { label: string; emoji: string; color: string }> = {
  2: { label: 'On a Roll!',      emoji: '🔥',  color: 'from-orange-400 to-amber-500' },
  3: { label: 'Hot Streak!',     emoji: '🔥🔥', color: 'from-orange-500 to-red-500'   },
  4: { label: 'Unstoppable!',    emoji: '⚡',   color: 'from-yellow-400 to-orange-500' },
  5: { label: 'Perfect Memory!', emoji: '🏆',   color: 'from-amber-400 to-yellow-400'  },
};

// ─── Types ────────────────────────────────────────────────────────────────────
type RoundState =
  | 'intro'        // Before first round
  | 'listening'    // TTS playing
  | 'choosing'     // Waiting for patient tap
  | 'correct'      // Patient got it right
  | 'assisted'     // Patient got it wrong — correct card glows
  | 'complete';    // All rounds done

interface Round {
  speaker: FamilyMember;
  phraseIndex: number;
  options: FamilyMember[];
  startedAt: number;
  hesitationCount: number;
}

// ─── TTS helper ───────────────────────────────────────────────────────────────
function speakAs(member: FamilyMember, phraseIndex: number, onEnd: () => void): void {
  if (!('speechSynthesis' in window)) { onEnd(); return; }
  window.speechSynthesis.cancel();

  const text = member.phrases[phraseIndex].en;
  const utt  = new SpeechSynthesisUtterance(text);
  utt.pitch  = member.tts.pitch;
  utt.rate   = member.tts.rate;
  utt.volume = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const genderHint = member.tts.gender === 'female'
    ? (v: SpeechSynthesisVoice) => v.name.toLowerCase().includes('female') || v.name.includes('Samantha') || v.name.includes('Victoria') || v.name.includes('Veena') || !v.name.includes('Rishi')
    : (v: SpeechSynthesisVoice) => v.name.toLowerCase().includes('male') || v.name.includes('Daniel') || v.name.includes('Alex') || v.name.includes('Rishi');

  const matched = voices.find(genderHint) ?? voices.find(v => v.lang.startsWith('en')) ?? null;
  if (matched) utt.voice = matched;

  utt.onend   = () => onEnd();
  utt.onerror = () => onEnd();
  window.speechSynthesis.speak(utt);
}

function buildRound(allMembers: FamilyMember[]): Round {
  const speaker     = allMembers[Math.floor(Math.random() * allMembers.length)];
  const phraseIndex = randomPhraseIndex();
  const others      = allMembers.filter(m => m.id !== speaker.id);
  const options     = [speaker, ...others].sort(() => Math.random() - 0.5);
  return { speaker, phraseIndex, options, startedAt: Date.now(), hesitationCount: 0 };
}

// ─── Streak Flame visual ──────────────────────────────────────────────────────
function StreakFlame({ streak }: { streak: number }) {
  if (streak === 0) return null;
  const size = Math.min(streak, 5); // cap visual scaling at 5
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: size }).map((_, i) => (
        <span
          key={i}
          className="text-orange-500"
          style={{ fontSize: `${14 + i * 3}px`, filter: i === size - 1 ? 'drop-shadow(0 0 4px #f97316)' : undefined }}
        >
          🔥
        </span>
      ))}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export const FamilyVoiceGamePage: React.FC = () => {
  const navigate = useNavigate();

  const [roundIndex, setRoundIndex]       = useState(0);
  const [round, setRound]                 = useState<Round>(() => buildRound(DEMO_FAMILY_MEMBERS));
  const [gameState, setGameState]         = useState<RoundState>('intro');
  const [selectedId, setSelectedId]       = useState<string | null>(null);
  const [score, setScore]                 = useState(0);
  const [assisted, setAssisted]           = useState(0);
  const [attempts, setAttempts]           = useState<GameAttempt[]>([]);
  const [isSpeaking, setIsSpeaking]       = useState(false);

  // ── Streak state ──────────────────────────────────────────────────────────
  const [currentStreak, setCurrentStreak]   = useState(0);
  const [bestStreak, setBestStreak]         = useState(0);
  const [showMilestoneBanner, setShowMilestoneBanner] = useState(false);
  const [milestoneBannerKey, setMilestoneBannerKey]   = useState(0); // force re-mount for animation

  const startTimeRef    = useRef<number>(Date.now());
  const hesitationRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  // Track hesitations every 4.5s while choosing
  useEffect(() => {
    if (gameState === 'choosing') {
      hesitationRef.current = setInterval(() => {
        setRound(prev => ({ ...prev, hesitationCount: prev.hesitationCount + 1 }));
      }, 4500);
    }
    return () => { if (hesitationRef.current) clearInterval(hesitationRef.current); };
  }, [gameState]);

  const playVoice = useCallback(() => {
    setIsSpeaking(true);
    setGameState('listening');
    speakAs(round.speaker, round.phraseIndex, () => {
      setIsSpeaking(false);
      setGameState('choosing');
      startTimeRef.current = Date.now();
    });
  }, [round]);

  const handleChoice = (member: FamilyMember) => {
    if (gameState !== 'choosing') return;
    if (hesitationRef.current) clearInterval(hesitationRef.current);

    const responseTimeMs = Date.now() - startTimeRef.current;
    const isCorrect      = member.id === round.speaker.id;
    setSelectedId(member.id);

    const attempt: GameAttempt = {
      attemptIndex:        roundIndex,
      targetItemId:        round.speaker.id as any,
      presentedOptionIds:  round.options.map(o => o.id) as any,
      selectedItemId:      member.id as any,
      isCorrect,
      responseTimeMs,
      hesitationCount:     round.hesitationCount,
      assistanceTriggered: !isCorrect,
      timestamp:           new Date().toISOString(),
    };

    setAttempts(prev => [...prev, attempt]);

    if (isCorrect) {
      setScore(s => s + 1);
      setGameState('correct');

      // ── Streak logic ──────────────────────────────────────────────────────
      setCurrentStreak(prev => {
        const next = prev + 1;
        setBestStreak(b => Math.max(b, next));
        // Show milestone banner at 2, 3, 4, 5
        if (STREAK_MILESTONES[next]) {
          setMilestoneBannerKey(k => k + 1);
          setShowMilestoneBanner(true);
          setTimeout(() => setShowMilestoneBanner(false), 1800);
        }
        return next;
      });
    } else {
      setAssisted(a => a + 1);
      setGameState('assisted');
      setCurrentStreak(0); // reset streak on wrong answer
    }

    setTimeout(() => advanceRound(attempt), 2200);
  };

  const advanceRound = (latestAttempt: GameAttempt) => {
    const nextIndex = roundIndex + 1;
    if (nextIndex >= TOTAL_ROUNDS) {
      finishGame([...attempts, latestAttempt]);
      return;
    }
    setRoundIndex(nextIndex);
    setRound(buildRound(DEMO_FAMILY_MEMBERS));
    setSelectedId(null);
    setGameState('intro');
  };

  const finishGame = async (finalAttempts: GameAttempt[]) => {
    setGameState('complete');
    window.speechSynthesis.cancel();

    const avgMs = finalAttempts.length
      ? finalAttempts.reduce((s, a) => s + a.responseTimeMs, 0) / finalAttempts.length
      : 3000;

    const h = new Date().getHours();
    const timeOfDay: GameSession['timeOfDay'] =
      h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';

    const finalCorrect = finalAttempts.filter(a => a.isCorrect).length;
    const finalAssisted = finalAttempts.filter(a => a.assistanceTriggered).length;

    const session: GameSession = {
      id:                    `session-voice-${Date.now()}`,
      patientId:             DEMO_PATIENT.id,
      gameType:              'family_voice_recognition',
      difficultyLevel:       2,
      totalRounds:           TOTAL_ROUNDS,
      correctAnswers:        finalCorrect,
      assistedAnswers:       finalAssisted,
      averageResponseTimeMs: Math.round(avgMs),
      totalHesitations:      finalAttempts.reduce((s, a) => s + a.hesitationCount, 0),
      attempts:              finalAttempts,
      startedAt:             new Date(Date.now() - finalAttempts.length * 15000).toISOString(),
      completedAt:           new Date().toISOString(),
      timeOfDay,
      synced:                false,
    };

    await storageRepo.saveGameSession(session);

    setTimeout(() => {
      navigate('/patient/game-result', {
        state: {
          score:         finalCorrect,
          total:         TOTAL_ROUNDS,
          gameType:      'family_voice_recognition',
          gameLabel:     'Aawaj Chinibo — Family Voice',
          assisted:      finalAssisted,
          avgResponseMs: session.averageResponseTimeMs,
          bestStreak,
        },
      });
    }, 1800);
  };

  const progressPct = ((roundIndex) / TOTAL_ROUNDS) * 100;
  const milestone = STREAK_MILESTONES[currentStreak];

  return (
    <div className="space-y-5 animate-calm-fade-in max-w-2xl mx-auto">

      {/* ── MILESTONE STREAK BANNER (floats in at top) ─────────────────────── */}
      {showMilestoneBanner && milestone && (
        <div
          key={milestoneBannerKey}
          className={`rounded-3xl bg-gradient-to-r ${milestone.color} text-white p-4 flex items-center justify-center gap-3 shadow-lg animate-calm-fade-in`}
        >
          <span className="text-3xl">{milestone.emoji}</span>
          <div className="text-center">
            <div className="font-black text-xl">{milestone.label}</div>
            <div className="text-white/80 text-sm font-medium">{currentStreak} in a row!</div>
          </div>
          <span className="text-3xl">{milestone.emoji}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-5 shadow-warm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => { window.speechSynthesis.cancel(); navigate('/patient/smriti-xorani'); }}
              className="w-10 h-10 rounded-2xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300 transition-colors"
              aria-label="Back to games"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider mb-0.5">
                <Sparkles className="w-3.5 h-3.5" />
                আৱাজ চিনিব (Aawaj Chinibo) — Game 4
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100">
                Recognise the Voice
              </h1>
            </div>
          </div>

          {/* Round counter + streak pill */}
          <div className="flex flex-col items-end gap-1 shrink-0">
            <div className="text-2xl font-black text-stone-900 dark:text-stone-100">
              {roundIndex}<span className="text-stone-400 font-normal text-base">/{TOTAL_ROUNDS}</span>
            </div>
            {currentStreak >= 2 && (
              <div className="flex items-center gap-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 px-2.5 py-0.5 rounded-full text-xs font-black">
                <Flame className="w-3.5 h-3.5" />
                {currentStreak} streak
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4 h-2.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-rose-400 to-rose-600 rounded-full transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* ── STREAK STATS BAR ─────────────────────────────────────────────────── */}
      {gameState !== 'complete' && (
        <div className="grid grid-cols-3 gap-3">
          {/* Current Streak */}
          <div className={`rounded-2xl border-2 p-3 text-center transition-all duration-500 ${
            currentStreak >= 3
              ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-300 dark:border-orange-700'
              : currentStreak >= 1
              ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800'
              : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800'
          }`}>
            <div className={`text-2xl font-black transition-all duration-300 ${
              currentStreak >= 3 ? 'text-orange-600 dark:text-orange-400 scale-110' : 'text-stone-900 dark:text-stone-100'
            }`}>
              {currentStreak}
            </div>
            <div className="flex items-center justify-center gap-1 mt-0.5">
              <Flame className={`w-3 h-3 ${currentStreak >= 1 ? 'text-orange-500' : 'text-stone-400'}`} />
              <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400">Current</span>
            </div>
            {currentStreak >= 2 && (
              <StreakFlame streak={currentStreak} />
            )}
          </div>

          {/* Score */}
          <div className="bg-white dark:bg-stone-900 rounded-2xl border-2 border-stone-200 dark:border-stone-800 p-3 text-center">
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{score}</div>
            <div className="flex items-center justify-center gap-1 mt-0.5">
              <Heart className="w-3 h-3 text-emerald-500" />
              <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400">Correct</span>
            </div>
          </div>

          {/* Best Streak */}
          <div className={`rounded-2xl border-2 p-3 text-center ${
            bestStreak >= 3
              ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-700'
              : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800'
          }`}>
            <div className={`text-2xl font-black ${bestStreak >= 3 ? 'text-yellow-600 dark:text-yellow-400' : 'text-stone-900 dark:text-stone-100'}`}>
              {bestStreak}
            </div>
            <div className="flex items-center justify-center gap-1 mt-0.5">
              <Trophy className={`w-3 h-3 ${bestStreak >= 3 ? 'text-yellow-500' : 'text-stone-400'}`} />
              <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400">Best</span>
            </div>
          </div>
        </div>
      )}

      {/* ── COMPLETE STATE ────────────────────────────────────────────────────── */}
      {gameState === 'complete' && (
        <div className="bg-white dark:bg-stone-900 rounded-3xl border-2 border-emerald-400 p-10 text-center space-y-4 shadow-warm">
          <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" />
          <h2 className="text-2xl font-black text-stone-900 dark:text-stone-100">Wonderful Session!</h2>

          {/* Streak summary on end screen */}
          {bestStreak >= 2 && (
            <div className={`rounded-2xl bg-gradient-to-r ${STREAK_MILESTONES[Math.min(bestStreak, 5)]?.color ?? 'from-orange-400 to-amber-500'} text-white px-5 py-3 inline-flex items-center gap-2 mx-auto`}>
              <Trophy className="w-5 h-5" />
              <span className="font-black">Best streak: {bestStreak} in a row!</span>
            </div>
          )}

          <p className="text-stone-500 dark:text-stone-400 text-sm">Saving your results…</p>
          <Loader2 className="w-6 h-6 text-emerald-500 mx-auto animate-spin" />
        </div>
      )}

      {/* ── GAME CARD ────────────────────────────────────────────────────────── */}
      {gameState !== 'complete' && (
        <>
          {/* Voice Player Card */}
          <div className={`rounded-3xl border-2 p-6 sm:p-8 shadow-warm text-center space-y-4 transition-all duration-500 ${
            gameState === 'correct'
              ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-300 dark:border-emerald-700'
              : gameState === 'assisted'
              ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-300 dark:border-amber-700'
              : 'bg-gradient-to-br from-rose-50 dark:from-rose-900/20 to-white dark:to-stone-900 border-rose-200 dark:border-rose-800'
          }`}>

            <div className="inline-flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/40 px-3 py-1 rounded-full">
              Round {roundIndex + 1} of {TOTAL_ROUNDS}
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100">
              {gameState === 'intro'     && 'Tap the button to hear a voice'}
              {gameState === 'listening' && 'Listen carefully…'}
              {gameState === 'choosing'  && 'Who is speaking? Tap their card below'}
              {gameState === 'correct'   && (currentStreak >= 3 ? `🔥 ${currentStreak} in a row! Amazing!` : '✅ Correct! Well done!')}
              {gameState === 'assisted'  && 'The glowing card was the right one'}
            </h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm font-medium">
              {gameState === 'intro'     && 'এই আৱাজটো কাৰ? (Whose voice is this?)'}
              {gameState === 'listening' && 'মনোযোগেৰে শুনক… (Listen carefully…)'}
              {gameState === 'choosing'  && 'তলৰ কাৰ্ডবোৰত টেপ কৰক (Tap the card below)'}
              {gameState === 'correct'   && 'আপোনাৰ পৰিয়ালৰ আৱাজ মনত আছে! 🌟'}
              {gameState === 'assisted'  && 'চিন্তা নাই — পৰৱৰ্তী ৰাউণ্ডত আকৌ চেষ্টা কৰক'}
            </p>

            {/* Big speaker button */}
            <button
              type="button"
              onClick={playVoice}
              disabled={gameState === 'listening' || gameState === 'correct' || gameState === 'assisted'}
              className={`mx-auto flex flex-col items-center justify-center gap-2 px-8 py-5 rounded-3xl border-4 transition-all duration-200 shadow-lg
                ${gameState === 'listening'
                  ? 'bg-rose-500 border-rose-400 text-white scale-105 cursor-not-allowed'
                  : gameState === 'intro' || gameState === 'choosing'
                  ? 'bg-white dark:bg-stone-800 border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:scale-105 cursor-pointer'
                  : 'bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-400 cursor-not-allowed'
                }`}
              aria-label="Play voice"
            >
              {gameState === 'listening'
                ? <Volume2 className="w-10 h-10 animate-pulse" />
                : isSpeaking
                ? <Loader2 className="w-10 h-10 animate-spin" />
                : <Play className="w-10 h-10" />
              }
              <span className="text-sm font-bold tracking-wide">
                {gameState === 'listening' ? 'Playing…' : gameState === 'choosing' ? 'Replay Voice' : 'Play Voice'}
              </span>
            </button>

            {gameState === 'choosing' && (
              <p className="text-xs text-stone-400 dark:text-stone-500 flex items-center justify-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                You can replay the voice as many times as you need
              </p>
            )}

            {/* Streak encouragement inside card when on a roll */}
            {gameState === 'choosing' && currentStreak >= 2 && (
              <div className="flex items-center justify-center gap-2 bg-orange-100 dark:bg-orange-900/30 rounded-2xl px-4 py-2">
                <Zap className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-black text-orange-700 dark:text-orange-400">
                  Keep it up! {currentStreak} in a row — don't break the streak!
                </span>
              </div>
            )}
          </div>

          {/* ── 4-option portrait grid ──────────────────────────────────────── */}
          {(gameState === 'choosing' || gameState === 'correct' || gameState === 'assisted') && (
            <div className="grid grid-cols-2 gap-4">
              {round.options.map(member => {
                const isSpeaker   = member.id === round.speaker.id;
                const isSelected  = selectedId === member.id;
                const showCorrect = (gameState === 'correct' && isSelected) || (gameState === 'assisted' && isSpeaker);
                const showWrong   = gameState === 'assisted' && isSelected && !isSpeaker;

                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => handleChoice(member)}
                    disabled={gameState !== 'choosing'}
                    className={`group relative rounded-3xl border-4 p-5 flex flex-col items-center gap-3 text-center transition-all duration-300 shadow-warm
                      ${showCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-400 dark:border-emerald-500 scale-[1.03]'
                        : showWrong
                        ? 'bg-red-50 dark:bg-red-900/20 border-red-400 dark:border-red-500 opacity-70'
                        : gameState === 'assisted' && !isSelected && !isSpeaker
                        ? 'bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 opacity-50'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 hover:border-rose-300 dark:hover:border-rose-700 hover:scale-[1.02] cursor-pointer'
                      }`}
                    aria-label={`Select ${member.name}`}
                  >
                    {showCorrect && (
                      <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center shadow-md">
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      </div>
                    )}
                    {showWrong && (
                      <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-red-500 flex items-center justify-center shadow-md">
                        <XCircle className="w-5 h-5 text-white" />
                      </div>
                    )}

                    {/* Avatar */}
                    <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${member.avatarGradient} flex items-center justify-center text-white font-black text-2xl shadow-md
                      ${showCorrect ? 'ring-4 ring-emerald-400 ring-offset-2' : ''}
                    `}>
                      {member.initials}
                    </div>

                    <div>
                      <div className="font-extrabold text-stone-900 dark:text-stone-100 text-base leading-tight">
                        {member.name}
                      </div>
                      <div className="text-xs font-medium text-stone-500 dark:text-stone-400 mt-0.5">
                        {member.regionalName}
                      </div>
                      <div className="mt-1 inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                        {member.relation}
                      </div>
                    </div>

                    {/* Reveal phrase after answer */}
                    {(gameState === 'correct' || gameState === 'assisted') && isSpeaker && (
                      <div className="text-xs text-emerald-700 dark:text-emerald-400 italic leading-snug font-medium border-t border-emerald-200 dark:border-emerald-800 pt-2 w-full">
                        "{round.speaker.phrases[round.phraseIndex].as}"
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
