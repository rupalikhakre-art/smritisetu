import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CulturalItemId, GameAttempt, GameSession } from '../../../types/game';
import { CULTURAL_ITEMS } from '../../../data/culturalThemes';
import { CulturalIcon } from '../../../components/game/CulturalIcons';
import { bambooAudio } from '../../../services/audio/bambooChimeAudio';
import { speechService } from '../../../services/voice/speechSynthesisService';
import { storageRepo } from '../../../services/storage/storageRepository';
import { DEMO_PATIENT } from '../../../data/seedData';
import { Volume2, Sparkles, Heart, ArrowLeft, Music, RotateCcw } from 'lucide-react';

type InstrumentId = 'dhol_drum' | 'pepa_horn' | 'jaapi';

const INSTRUMENTS: { id: InstrumentId; name: string; regionalName: string; soundType: string; color: string }[] = [
  { id: 'dhol_drum', name: 'Assam Dhol', regionalName: 'ঢোল (Wooden Drum)', soundType: 'Resonant Rhythm Strike', color: 'border-amber-300' },
  { id: 'pepa_horn', name: 'Buffalo Pepa', regionalName: 'পেঁপা (Buffalo Horn)', soundType: 'Soulful Reed Melody', color: 'border-purple-300' },
  { id: 'jaapi', name: 'Jaapi Chime', regionalName: 'জাপি (Acoustic Bell)', soundType: 'Clear Bamboo Resonance', color: 'border-red-300' },
];

export const RhythmRecallPage: React.FC = () => {
  const navigate = useNavigate();

  const [currentRound, setCurrentRound] = useState(1);
  const totalRounds = 3;
  const [isPlayingSequence, setIsPlayingSequence] = useState(false);
  const [activeHighlightId, setActiveHighlightId] = useState<InstrumentId | null>(null);
  const [assistedInstrumentId, setAssistedInstrumentId] = useState<InstrumentId | null>(null);

  // Sequence state
  const [targetSequence, setTargetSequence] = useState<InstrumentId[]>([]);
  const [playerInputStep, setPlayerInputStep] = useState(0);

  // Interaction telemetry
  const roundStartTimeRef = useRef<number>(Date.now());
  const hesitationCountRef = useRef<number>(0);
  const assistanceTriggeredRef = useRef<boolean>(false);
  const attemptsHistoryRef = useRef<GameAttempt[]>([]);
  const hesitationTimerRef = useRef<any>(null);

  const playInstrumentSound = (id: InstrumentId) => {
    if (id === 'dhol_drum') bambooAudio.playDholDrum();
    else if (id === 'pepa_horn') bambooAudio.playPepaHorn();
    else if (id === 'jaapi') bambooAudio.playJaapiChime();
  };

  const startNewRound = (roundNum: number) => {
    setIsPlayingSequence(true);
    setActiveHighlightId(null);
    setAssistedInstrumentId(null);
    setPlayerInputStep(0);
    hesitationCountRef.current = 0;
    assistanceTriggeredRef.current = false;

    const seqLength = roundNum <= 2 ? 2 : 3;
    const instrumentKeys: InstrumentId[] = ['dhol_drum', 'pepa_horn', 'jaapi'];
    const newSeq: InstrumentId[] = [];

    for (let i = 0; i < seqLength; i++) {
      const randKey = instrumentKeys[Math.floor(Math.random() * instrumentKeys.length)];
      newSeq.push(randKey);
    }

    setTargetSequence(newSeq);

    speechService.speak(`Listen carefully to the rhythm.`, () => {
      playbackSequence(newSeq);
    });
  };

  const playbackSequence = async (sequence: InstrumentId[]) => {
    setIsPlayingSequence(true);
    setActiveHighlightId(null);
    setAssistedInstrumentId(null);

    for (let i = 0; i < sequence.length; i++) {
      await new Promise(r => setTimeout(r, 650));
      const instId = sequence[i];
      setActiveHighlightId(instId);
      playInstrumentSound(instId);
      await new Promise(r => setTimeout(r, 800));
      setActiveHighlightId(null);
    }

    setIsPlayingSequence(false);
    roundStartTimeRef.current = Date.now();

    speechService.speak("Now your turn. Touch the instruments in the same order.");
    resetHesitationTimer(sequence, 0);
  };

  const resetHesitationTimer = (seq: InstrumentId[], stepIndex: number) => {
    if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current);
    hesitationTimerRef.current = setTimeout(() => {
      if (stepIndex < seq.length) {
        hesitationCountRef.current++;
        assistanceTriggeredRef.current = true;
        const expectedNext = seq[stepIndex];
        setAssistedInstrumentId(expectedNext);
        bambooAudio.playGentleAssistanceTone();
        const inst = INSTRUMENTS.find(i => i.id === expectedNext)!;
        speechService.speak(`Gentle hint: Touch the glowing ${inst.name} next.`);
      }
    }, 7500);
  };

  useEffect(() => {
    startNewRound(1);
    return () => {
      if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current);
      speechService.stop();
    };
  }, []);

  const handleInstrumentTap = (id: InstrumentId) => {
    if (isPlayingSequence) return;

    playInstrumentSound(id);
    setActiveHighlightId(id);
    setTimeout(() => setActiveHighlightId(null), 350);

    const expectedId = targetSequence[playerInputStep];
    const isMatch = id === expectedId;
    const responseTimeMs = Date.now() - roundStartTimeRef.current;

    if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current);

    if (!isMatch) {
      hesitationCountRef.current++;
      assistanceTriggeredRef.current = true;
      setAssistedInstrumentId(expectedId);
      bambooAudio.playGentleAssistanceTone();
      const inst = INSTRUMENTS.find(i => i.id === expectedId)!;
      speechService.speak(`Touch the glowing ${inst.name} to continue.`);
      return;
    }

    setAssistedInstrumentId(null);
    const nextStep = playerInputStep + 1;
    setPlayerInputStep(nextStep);

    attemptsHistoryRef.current.push({
      attemptIndex: attemptsHistoryRef.current.length,
      targetItemId: expectedId as CulturalItemId,
      presentedOptionIds: ['dhol_drum', 'pepa_horn', 'jaapi'],
      selectedItemId: id as CulturalItemId,
      isCorrect: true,
      responseTimeMs,
      hesitationCount: hesitationCountRef.current,
      assistanceTriggered: assistanceTriggeredRef.current,
      timestamp: new Date().toISOString(),
    });

    if (nextStep >= targetSequence.length) {
      bambooAudio.playBambooChime(true);
      try {
        confetti({
          particleCount: 30,
          spread: 60,
          origin: { y: 0.65 },
          colors: ['#CA8A04', '#9333EA', '#DC2626'],
        });
      } catch {}

      setTimeout(() => {
        if (currentRound < totalRounds) {
          const nextR = currentRound + 1;
          setCurrentRound(nextR);
          startNewRound(nextR);
        } else {
          finishGameSession();
        }
      }, 1600);
    } else {
      resetHesitationTimer(targetSequence, nextStep);
    }
  };

  const finishGameSession = async () => {
    const attempts = attemptsHistoryRef.current;
    const correctCount = attempts.filter(a => a.isCorrect && !a.assistanceTriggered).length;
    const assistedCount = attempts.filter(a => a.assistanceTriggered).length;
    const avgResponseTimeMs = attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.responseTimeMs, 0) / attempts.length)
      : 2900;
    const totalHesitations = attempts.reduce((sum, a) => sum + a.hesitationCount, 0);

    const now = new Date();
    const hours = now.getHours();
    const timeOfDay: 'morning' | 'afternoon' | 'evening' = 
      hours < 12 ? 'morning' : hours < 17 ? 'afternoon' : 'evening';

    const session: GameSession = {
      id: `session-rhythm-${Date.now()}`,
      patientId: DEMO_PATIENT.id,
      gameType: 'smriti_xorani_rhythm',
      difficultyLevel: currentRound >= 3 ? 2 : 1,
      totalRounds,
      correctAnswers: correctCount,
      assistedAnswers: assistedCount,
      averageResponseTimeMs: avgResponseTimeMs,
      totalHesitations,
      attempts,
      startedAt: new Date(Date.now() - 60000).toISOString(),
      completedAt: new Date().toISOString(),
      timeOfDay,
      synced: false,
    };

    await storageRepo.saveGameSession(session);
    navigate('/patient/game-result', { state: { session } });
  };

  return (
    <div className="space-y-6 animate-calm-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border-2 border-warm-border p-5 shadow-warm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/patient/smriti-xorani')}
            type="button"
            className="w-11 h-11 rounded-2xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 transition-colors shadow-sm"
            title="Return to Game Suite"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <span className="text-xs font-bold text-purple-800 uppercase tracking-wider block">
              Smriti Xorani • Bihu Sondo (বিহু ছন্দ)
            </span>
            <div className="text-lg sm:text-xl font-black text-stone-900 mt-0.5">
              Rhythm Sequence Recall • Melody {currentRound} of {totalRounds}
            </div>
          </div>
        </div>

        <button
          onClick={() => playbackSequence(targetSequence)}
          disabled={isPlayingSequence}
          type="button"
          className="touch-target-lg px-4 py-2 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-300 text-purple-900 font-bold text-sm flex items-center gap-2 transition-all shadow-sm"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Replay Melody</span>
        </button>
      </div>

      {/* Guidance Banner */}
      <div className="bg-gradient-to-r from-purple-50 via-warm-card to-amber-50 rounded-3xl border-2 border-purple-200/90 p-6 text-center space-y-2.5 shadow-sm">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-200 text-purple-900 text-xs font-black">
          <Music className="w-3.5 h-3.5" />
          <span>Auditory-Visual Sequential Recall</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
          {isPlayingSequence ? 'Listen to the Rhythm (সুৰ শুনক)...' : 'Repeat the Folk Melody (সুৰ বজায় ৰাখক)'}
        </h1>

        <p className="text-stone-600 text-sm sm:text-base max-w-lg mx-auto font-medium">
          {isPlayingSequence 
            ? 'Watch and listen as each traditional instrument sounds.' 
            : `Touch the instruments in order (${playerInputStep} of ${targetSequence.length} completed).`}
        </p>

        {/* Step indicator bubbles */}
        <div className="flex items-center justify-center gap-2.5 pt-2">
          {targetSequence.map((_, idx) => (
            <div
              key={idx}
              className={`h-4.5 rounded-full transition-all duration-300 ${
                idx < playerInputStep
                  ? 'w-10 bg-emerald-600 shadow-sm'
                  : idx === playerInputStep
                  ? 'w-10 bg-amber-500 animate-pulse ring-4 ring-amber-200 shadow-sm'
                  : 'w-4.5 bg-stone-300'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 3 TACTILE FOLK INSTRUMENT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {INSTRUMENTS.map((inst) => {
          const item = CULTURAL_ITEMS[inst.id];
          const isHighlighted = activeHighlightId === inst.id;
          const isAssisted = assistedInstrumentId === inst.id;

          return (
            <button
              key={inst.id}
              onClick={() => handleInstrumentTap(inst.id)}
              disabled={isPlayingSequence}
              type="button"
              className={`touch-target-lg p-6 sm:p-8 rounded-3xl border-3 flex flex-col items-center justify-center text-center transition-all duration-300 select-none shadow-warm ${
                isHighlighted
                  ? 'bg-amber-100 border-amber-500 scale-105 shadow-glow-gold'
                  : isAssisted
                  ? 'assist-target-glow bg-amber-50 cursor-pointer'
                  : 'bg-white border-warm-border hover:border-amber-400 hover:shadow-warm-hover active:scale-95 cursor-pointer'
              }`}
            >
              {/* Animated Sound Ripple Ring when struck */}
              <div className="relative">
                {isHighlighted && (
                  <span className="absolute -inset-3 rounded-3xl bg-amber-400/40 animate-ping pointer-events-none" />
                )}
                <div 
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl flex items-center justify-center mb-3 transition-transform shadow-sm"
                  style={{ backgroundColor: item.colorScheme.bg }}
                >
                  <CulturalIcon id={inst.id} className="w-20 h-20 sm:w-24 sm:h-24" />
                </div>
              </div>

              <span className="font-black text-stone-900 text-lg sm:text-xl leading-tight">
                {inst.name}
              </span>
              <span className="text-xs sm:text-sm font-bold text-amber-800 mt-0.5">
                {inst.regionalName}
              </span>
              <span className="text-[11px] text-stone-500 mt-1 font-medium">
                {inst.soundType}
              </span>

              {isAssisted && (
                <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-200 text-amber-900 text-xs font-black animate-pulse shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Touch Next</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="text-center text-stone-500 text-xs flex items-center justify-center gap-2 pt-2">
        <Heart className="w-4 h-4 text-amber-600" />
        <span>Synthesized traditional acoustic tones. Zero frustration and peaceful.</span>
      </div>
    </div>
  );
};
