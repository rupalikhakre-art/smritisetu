/**
 * FamilyPhotoGamePage — "Mukh Chinibo" (Recognise the Face)
 * ──────────────────────────────────────────────────────────
 * Game 5 in the Smriti Xorani suite.
 *
 * Game flow per round:
 *  1. A blurred/silhouette avatar is revealed — the "photo"
 *  2. A simulated video plays (animated avatar + caption text)
 *  3. Progressive clues are shown one at a time
 *  4. Patient taps who they think it is from 4 portrait cards
 *  5. Correct → green celebrate + fun fact revealed 🎉
 *     Wrong  → gentle hint highlight on correct card
 *  6. After TOTAL_ROUNDS → navigate to GameResultPage
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Play, CheckCircle2, XCircle, Sparkles,
  Eye, EyeOff, Lightbulb, Heart, Loader2, Trophy, Flame, Video,
} from 'lucide-react';
import {
  DEMO_PHOTO_MEMBERS,
  FamilyPhotoMember,
  getShuffledPhotoMembers,
} from '../../../data/familyPhotoData';
import { storageRepo } from '../../../services/storage/storageRepository';
import { DEMO_PATIENT } from '../../../data/seedData';
import { GameSession, GameAttempt } from '../../../types/game';

// ─── Constants ────────────────────────────────────────────────────────────────
const TOTAL_ROUNDS = 5;
const VIDEO_PLAY_MS = 3500; // Simulated "video" duration

// ─── Types ────────────────────────────────────────────────────────────────────
type RoundState =
  | 'intro'      // Blurred avatar shown, video not yet played
  | 'video'      // Animated avatar + caption playing
  | 'clues'      // Progressive clue cards revealed
  | 'choosing'   // Patient choosing from 4 cards
  | 'correct'    // Got it right
  | 'assisted'   // Got it wrong — correct glows
  | 'complete';  // All rounds done

interface Round {
  subject: FamilyPhotoMember;
  options: FamilyPhotoMember[];
  clueIndex: number;     // 0 = hardest clue visible, increments
  startedAt: number;
  hesitationCount: number;
}

function buildRound(): Round {
  const all = [...DEMO_PHOTO_MEMBERS];
  const subject = all[Math.floor(Math.random() * all.length)];
  const options = getShuffledPhotoMembers();
  return { subject, options, clueIndex: 0, startedAt: Date.now(), hesitationCount: 0 };
}

// ─── Animated Avatar (simulates a video frame) ────────────────────────────────
function VideoAvatar({ member, isPlaying }: { member: FamilyPhotoMember; isPlaying: boolean }) {
  return (
    <div className="relative flex flex-col items-center gap-3">
      {/* Avatar circle with pulse animation when "playing" */}
      <div className={`relative w-36 h-36 rounded-full bg-gradient-to-br ${member.avatarGradient}
        flex items-center justify-center text-white shadow-2xl transition-all duration-500
        ${isPlaying ? 'scale-110 ring-4 ring-white/60 ring-offset-4 ring-offset-transparent' : 'scale-100'}
      `}>
        <span className="text-5xl font-black select-none">{member.initials}</span>
        {/* Emoji badge */}
        <span className="absolute -bottom-2 -right-2 text-3xl">{member.emoji}</span>

        {/* Recording dot */}
        {isPlaying && (
          <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 rounded-full animate-pulse shadow-md" />
        )}
      </div>

      {/* Ripple rings when playing */}
      {isPlaying && (
        <>
          <span className="absolute w-36 h-36 rounded-full border-2 border-white/30 animate-ping" />
          <span className="absolute w-44 h-44 rounded-full border border-white/15 animate-ping [animation-delay:0.3s]" />
        </>
      )}
    </div>
  );
}

// ─── Blurred Silhouette (before video plays) ───────────────────────────────────
function BlurredAvatar({ member }: { member: FamilyPhotoMember }) {
  return (
    <div className={`w-36 h-36 rounded-full bg-gradient-to-br ${member.avatarGradient}
      flex items-center justify-center blur-xl opacity-60 shadow-xl select-none`}>
      <span className="text-5xl font-black text-white">{member.initials}</span>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export const FamilyPhotoGamePage: React.FC = () => {
  const navigate = useNavigate();

  const [roundIndex, setRoundIndex]   = useState(0);
  const [round, setRound]             = useState<Round>(buildRound);
  const [gameState, setGameState]     = useState<RoundState>('intro');
  const [selectedId, setSelectedId]   = useState<string | null>(null);
  const [score, setScore]             = useState(0);
  const [assisted, setAssisted]       = useState(0);
  const [attempts, setAttempts]       = useState<GameAttempt[]>([]);
  const [bestStreak, setBestStreak]   = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [videoProgress, setVideoProgress] = useState(0); // 0–100

  const hesitationRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef    = useRef<number>(Date.now());
  const videoTimerRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  // Track hesitations
  useEffect(() => {
    if (gameState === 'choosing') {
      hesitationRef.current = setInterval(() => {
        setRound(prev => ({ ...prev, hesitationCount: prev.hesitationCount + 1 }));
      }, 4500);
    }
    return () => { if (hesitationRef.current) clearInterval(hesitationRef.current); };
  }, [gameState]);

  // Play the simulated video
  const playVideo = useCallback(() => {
    setGameState('video');
    setVideoProgress(0);

    const step = 100 / (VIDEO_PLAY_MS / 50);
    videoTimerRef.current = setInterval(() => {
      setVideoProgress(prev => {
        if (prev >= 100) {
          clearInterval(videoTimerRef.current!);
          setGameState('clues');
          startTimeRef.current = Date.now();
          return 100;
        }
        return prev + step;
      });
    }, 50);
  }, []);

  // Reveal next clue
  const revealNextClue = () => {
    setRound(prev => ({
      ...prev,
      clueIndex: Math.min(prev.clueIndex + 1, prev.subject.clues.length - 1),
    }));
  };

  // Move to choosing state
  const handleReadyToChoose = () => {
    setGameState('choosing');
    startTimeRef.current = Date.now();
  };

  const handleChoice = (member: FamilyPhotoMember) => {
    if (gameState !== 'choosing') return;
    if (hesitationRef.current) clearInterval(hesitationRef.current);

    const responseTimeMs = Date.now() - startTimeRef.current;
    const isCorrect = member.id === round.subject.id;
    setSelectedId(member.id);

    const attempt: GameAttempt = {
      attemptIndex:       roundIndex,
      targetItemId:       round.subject.id as any,
      presentedOptionIds: round.options.map(o => o.id) as any,
      selectedItemId:     member.id as any,
      isCorrect,
      responseTimeMs,
      hesitationCount:    round.hesitationCount,
      assistanceTriggered: !isCorrect,
      timestamp:          new Date().toISOString(),
    };

    setAttempts(prev => [...prev, attempt]);

    if (isCorrect) {
      setScore(s => s + 1);
      setGameState('correct');
      setCurrentStreak(prev => {
        const next = prev + 1;
        setBestStreak(b => Math.max(b, next));
        return next;
      });
    } else {
      setAssisted(a => a + 1);
      setGameState('assisted');
      setCurrentStreak(0);
    }

    setTimeout(() => advanceRound(attempt), 2500);
  };

  const advanceRound = (latestAttempt: GameAttempt) => {
    const nextIndex = roundIndex + 1;
    if (nextIndex >= TOTAL_ROUNDS) {
      finishGame([...attempts, latestAttempt]);
      return;
    }
    setRoundIndex(nextIndex);
    setRound(buildRound());
    setSelectedId(null);
    setVideoProgress(0);
    setGameState('intro');
  };

  const finishGame = async (finalAttempts: GameAttempt[]) => {
    setGameState('complete');

    const avgMs = finalAttempts.length
      ? finalAttempts.reduce((s, a) => s + a.responseTimeMs, 0) / finalAttempts.length
      : 3000;

    const h = new Date().getHours();
    const timeOfDay: GameSession['timeOfDay'] =
      h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';

    const finalCorrect  = finalAttempts.filter(a => a.isCorrect).length;
    const finalAssisted = finalAttempts.filter(a => a.assistanceTriggered).length;

    const session: GameSession = {
      id:                    `session-photo-${Date.now()}`,
      patientId:             DEMO_PATIENT.id,
      gameType:              'family_voice_recognition', // reuse existing type key
      difficultyLevel:       2,
      totalRounds:           TOTAL_ROUNDS,
      correctAnswers:        finalCorrect,
      assistedAnswers:       finalAssisted,
      averageResponseTimeMs: Math.round(avgMs),
      totalHesitations:      finalAttempts.reduce((s, a) => s + a.hesitationCount, 0),
      attempts:              finalAttempts,
      startedAt:             new Date(Date.now() - finalAttempts.length * 20000).toISOString(),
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
          gameType:      'family_photo_recognition',
          gameLabel:     'Mukh Chinibo — Family Faces',
          assisted:      finalAssisted,
          avgResponseMs: session.averageResponseTimeMs,
          bestStreak,
        },
      });
    }, 2000);
  };

  const progressPct = (roundIndex / TOTAL_ROUNDS) * 100;
  const isAnswered  = gameState === 'correct' || gameState === 'assisted';

  return (
    <div className="space-y-5 animate-calm-fade-in max-w-2xl mx-auto">

      {/* ── HEADER ────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-warm-border dark:border-stone-800 p-5 shadow-warm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/patient/smriti-xorani')}
              className="w-10 h-10 rounded-2xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300 transition-colors"
              aria-label="Back to games"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-violet-400 uppercase tracking-wider mb-0.5">
                <Sparkles className="w-3.5 h-3.5" />
                মুখ চিনিব (Mukh Chinibo) — Game 5
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100">
                Recognise the Face
              </h1>
            </div>
          </div>

          {/* Round + streak */}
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
            className="h-full bg-gradient-to-r from-violet-400 to-purple-600 rounded-full transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* ── COMPLETE STATE ────────────────────────────────────────────────── */}
      {gameState === 'complete' && (
        <div className="bg-white dark:bg-stone-900 rounded-3xl border-2 border-emerald-400 p-10 text-center space-y-4 shadow-warm">
          <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" />
          <h2 className="text-2xl font-black text-stone-900 dark:text-stone-100">Wonderful Session!</h2>
          {bestStreak >= 2 && (
            <div className="rounded-2xl bg-gradient-to-r from-orange-400 to-amber-500 text-white px-5 py-3 inline-flex items-center gap-2 mx-auto">
              <Trophy className="w-5 h-5" />
              <span className="font-black">Best streak: {bestStreak} in a row!</span>
            </div>
          )}
          <p className="text-stone-500 dark:text-stone-400 text-sm">Saving your results…</p>
          <Loader2 className="w-6 h-6 text-emerald-500 mx-auto animate-spin" />
        </div>
      )}

      {/* ── MAIN GAME CARD ────────────────────────────────────────────────── */}
      {gameState !== 'complete' && (
        <>
          {/* Photo / Video Panel */}
          <div className={`rounded-3xl border-2 p-6 sm:p-8 shadow-warm text-center space-y-5 transition-all duration-500 ${
            gameState === 'correct'
              ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-300 dark:border-emerald-700'
              : gameState === 'assisted'
              ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-300 dark:border-amber-700'
              : 'bg-gradient-to-br from-violet-50 dark:from-violet-900/20 to-white dark:to-stone-900 border-violet-200 dark:border-violet-800'
          }`}>

            <div className="inline-flex items-center gap-2 text-xs font-bold text-violet-700 dark:text-violet-400 bg-violet-100 dark:bg-violet-900/40 px-3 py-1 rounded-full">
              Round {roundIndex + 1} of {TOTAL_ROUNDS}
            </div>

            {/* Instruction heading */}
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100">
              {gameState === 'intro'    && 'Watch the video to recognise the person'}
              {gameState === 'video'    && 'Watch carefully… who is this?'}
              {gameState === 'clues'    && 'Read the clues and choose below'}
              {gameState === 'choosing' && 'Who is this person? Tap their card!'}
              {gameState === 'correct'  && (currentStreak >= 3 ? `🔥 ${currentStreak} in a row! Amazing!` : '✅ Correct! Well done!')}
              {gameState === 'assisted' && 'The glowing card was the right one'}
            </h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm font-medium -mt-2">
              {gameState === 'intro'    && 'এই মানুহজন কোন? (Who is this person?)'}
              {gameState === 'video'    && 'মনোযোগেৰে চাওক… (Watch carefully…)'}
              {gameState === 'clues'    && 'সংকেত পঢ়ক আৰু বাছক (Read clues and choose)'}
              {gameState === 'choosing' && 'তলৰ কাৰ্ডটো টেপ কৰক (Tap a card below)'}
              {gameState === 'correct'  && 'আপোনাৰ পৰিয়ালৰ মুখ মনত আছে! 🌟'}
              {gameState === 'assisted' && 'চিন্তা নাই — পৰৱৰ্তী ৰাউণ্ডত আকৌ চেষ্টা কৰক'}
            </p>

            {/* Avatar / Video simulation area */}
            <div className="flex justify-center py-2">
              {gameState === 'intro' ? (
                <BlurredAvatar member={round.subject} />
              ) : (
                <VideoAvatar
                  member={round.subject}
                  isPlaying={gameState === 'video'}
                />
              )}
            </div>

            {/* Video caption (when video playing or after) */}
            {(gameState === 'video' || isAnswered) && (
              <div className="bg-stone-900/80 dark:bg-black/60 text-white rounded-2xl px-4 py-3 text-sm font-medium leading-snug max-w-sm mx-auto">
                <div>{round.subject.videoCaption.en}</div>
                <div className="text-violet-300 text-xs mt-0.5">{round.subject.videoCaption.as}</div>
              </div>
            )}

            {/* Video progress bar */}
            {gameState === 'video' && (
              <div className="w-full max-w-xs mx-auto h-1.5 bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full transition-all duration-75"
                  style={{ width: `${videoProgress}%` }}
                />
              </div>
            )}

            {/* Clues section */}
            {(gameState === 'clues' || gameState === 'choosing') && (
              <div className="space-y-2 text-left max-w-sm mx-auto">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                  <Lightbulb className="w-3.5 h-3.5" />
                  Clues ({round.clueIndex + 1} of {round.subject.clues.length})
                </div>
                {round.subject.clues.slice(0, round.clueIndex + 1).map((clue, i) => (
                  <div
                    key={i}
                    className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-3.5 py-2.5 text-sm"
                  >
                    <div className="font-semibold text-stone-800 dark:text-stone-200">{clue.en}</div>
                    <div className="text-amber-700 dark:text-amber-400 text-xs mt-0.5 font-medium">{clue.as}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Fun fact on correct answer */}
            {gameState === 'correct' && (
              <div className="bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 rounded-2xl px-4 py-3 text-sm text-emerald-900 dark:text-emerald-300 font-semibold max-w-sm mx-auto flex items-start gap-2">
                <Heart className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{round.subject.funFact}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {/* Play video button */}
              {(gameState === 'intro' || gameState === 'clues') && (
                <button
                  type="button"
                  onClick={playVideo}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border-2 border-violet-300 dark:border-violet-700 bg-white dark:bg-stone-800 text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-900/20 font-bold text-sm transition-all hover:scale-105 shadow-sm"
                >
                  <Video className="w-5 h-5" />
                  {gameState === 'intro' ? 'Play Video' : 'Replay Video'}
                </button>
              )}

              {/* Show next clue */}
              {gameState === 'clues' && round.clueIndex < round.subject.clues.length - 1 && (
                <button
                  type="button"
                  onClick={revealNextClue}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 hover:bg-amber-100 font-bold text-sm transition-all hover:scale-105 shadow-sm"
                >
                  <Lightbulb className="w-5 h-5" />
                  Next Clue
                </button>
              )}

              {/* I'm ready to choose */}
              {gameState === 'clues' && (
                <button
                  type="button"
                  onClick={handleReadyToChoose}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-bold text-sm hover:from-violet-600 hover:to-purple-700 transition-all hover:scale-105 shadow-md"
                >
                  <Eye className="w-5 h-5" />
                  I Know Who It Is!
                </button>
              )}

              {/* Show clues button from intro state */}
              {gameState === 'intro' && (
                <button
                  type="button"
                  onClick={() => setGameState('clues')}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl border-2 border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 font-bold text-sm transition-all shadow-sm"
                >
                  <EyeOff className="w-5 h-5" />
                  Show Clues Instead
                </button>
              )}
            </div>
          </div>

          {/* ── 4-option portrait grid ─────────────────────────────────────── */}
          {(gameState === 'choosing' || isAnswered) && (
            <div className="grid grid-cols-2 gap-4">
              {round.options.map(member => {
                const isSubject  = member.id === round.subject.id;
                const isSelected = selectedId === member.id;
                const showCorrect = (gameState === 'correct' && isSelected) || (gameState === 'assisted' && isSubject);
                const showWrong   = gameState === 'assisted' && isSelected && !isSubject;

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
                        : isAnswered && !isSelected && !isSubject
                        ? 'bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 opacity-40'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 hover:border-violet-300 dark:hover:border-violet-700 hover:scale-[1.02] cursor-pointer'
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

                    {/* Photo avatar */}
                    <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${member.avatarGradient}
                      flex items-center justify-center text-white font-black text-xl shadow-md relative
                      ${showCorrect ? 'ring-4 ring-emerald-400 ring-offset-2' : ''}
                    `}>
                      <span>{member.initials}</span>
                      <span className="absolute -bottom-1.5 -right-1.5 text-xl">{member.emoji}</span>
                    </div>

                    <div>
                      <div className="font-extrabold text-stone-900 dark:text-stone-100 text-base leading-tight">
                        {member.name}
                      </div>
                      <div className="text-xs font-medium text-stone-500 dark:text-stone-400 mt-0.5">
                        {member.regionalName}
                      </div>
                      <div className="mt-1 inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                        {member.relation} ({member.relationAssamese})
                      </div>
                    </div>

                    {/* Fun fact reveal on correct card */}
                    {isAnswered && isSubject && (
                      <div className="text-xs text-emerald-700 dark:text-emerald-400 italic leading-snug font-medium border-t border-emerald-200 dark:border-emerald-800 pt-2 w-full">
                        {member.funFact}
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
