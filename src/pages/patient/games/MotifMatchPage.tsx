import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CulturalItemId, GameAttempt, GameSession } from '../../../types/game';
import { CULTURAL_ITEMS } from '../../../data/culturalThemes';
import { CulturalIcon } from '../../../components/game/CulturalIcons';
import { DynamicDifficultyEngine } from '../../../engine/dda/ddaEngine';
import { bambooAudio } from '../../../services/audio/bambooChimeAudio';
import { speechService } from '../../../services/voice/speechSynthesisService';
import { storageRepo } from '../../../services/storage/storageRepository';
import { DEMO_PATIENT } from '../../../data/seedData';
import { Volume2, Sparkles, Heart, ArrowLeft } from 'lucide-react';

export const MotifMatchPage: React.FC = () => {
  const navigate = useNavigate();
  const ddaEngineRef = useRef(new DynamicDifficultyEngine(1));

  // Game state
  const [currentRound, setCurrentRound] = useState(1);
  const totalRounds = 4;
  const [difficultyLevel, setDifficultyLevel] = useState<1 | 2 | 3 | 4>(1);

  // Target and option pool
  const [targetId, setTargetId] = useState<CulturalItemId>('muga_silk');
  const [options, setOptions] = useState<CulturalItemId[]>([]);

  // Zero-penalty assistance states
  const [fadedOptions, setFadedOptions] = useState<CulturalItemId[]>([]);
  const [assistedOption, setAssistedOption] = useState<CulturalItemId | null>(null);

  // Interaction timing and hesitation tracking
  const roundStartTimeRef = useRef<number>(Date.now());
  const hesitationCountRef = useRef<number>(0);
  const assistanceTriggeredRef = useRef<boolean>(false);
  const attemptsHistoryRef = useRef<GameAttempt[]>([]);
  const hasAnsweredRef = useRef<boolean>(false);
  const hesitationTimerRef = useRef<any>(null);

  const generateRound = (level: 1 | 2 | 3 | 4) => {
    hasAnsweredRef.current = false;
    assistanceTriggeredRef.current = false;
    hesitationCountRef.current = 0;
    setFadedOptions([]);
    setAssistedOption(null);

    const allKeys = Object.keys(CULTURAL_ITEMS) as CulturalItemId[];
    const randomTarget = allKeys[Math.floor(Math.random() * allKeys.length)];
    setTargetId(randomTarget);

    const cardCount = level === 1 ? 2 : level === 2 ? 3 : 4;
    const otherKeys = allKeys.filter(k => k !== randomTarget);
    const shuffledOthers = [...otherKeys].sort(() => 0.5 - Math.random());
    const selectedDistractors = shuffledOthers.slice(0, cardCount - 1);

    const roundOptions = [randomTarget, ...selectedDistractors].sort(() => 0.5 - Math.random());
    setOptions(roundOptions);

    roundStartTimeRef.current = Date.now();

    const item = CULTURAL_ITEMS[randomTarget];
    const prompt = `Please touch the ${item.name}. ${item.phoneticName}.`;
    speechService.speak(prompt);

    if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current);
    hesitationTimerRef.current = setTimeout(() => {
      if (!hasAnsweredRef.current) {
        hesitationCountRef.current++;
        provideGentleGuidance(randomTarget);
      }
    }, 7500);
  };

  useEffect(() => {
    generateRound(difficultyLevel);
    return () => {
      if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current);
      speechService.stop();
    };
  }, []);

  const provideGentleGuidance = (correctTarget: CulturalItemId) => {
    assistanceTriggeredRef.current = true;
    bambooAudio.playGentleAssistanceTone();

    setAssistedOption(correctTarget);
    const wrongOnes = options.filter(o => o !== correctTarget);
    setFadedOptions(wrongOnes);

    const item = CULTURAL_ITEMS[correctTarget];
    speechService.speak(`Look at the gentle golden glow. This is the lovely ${item.name}. Touch the glowing card.`);
  };

  const handleCardClick = (selected: CulturalItemId) => {
    if (hasAnsweredRef.current) return;

    const responseTimeMs = Date.now() - roundStartTimeRef.current;
    if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current);

    const isCorrect = selected === targetId;

    if (!isCorrect) {
      hesitationCountRef.current++;
      provideGentleGuidance(targetId);
      return;
    }

    hasAnsweredRef.current = true;
    bambooAudio.playBambooChime(true);

    try {
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { y: 0.65 },
        colors: ['#D97706', '#15803D', '#F59E0B', '#3B82F6'],
      });
    } catch {}

    const attempt: GameAttempt = {
      attemptIndex: currentRound - 1,
      targetItemId: targetId,
      presentedOptionIds: options,
      selectedItemId: selected,
      isCorrect: true,
      responseTimeMs,
      hesitationCount: hesitationCountRef.current,
      assistanceTriggered: assistanceTriggeredRef.current,
      timestamp: new Date().toISOString(),
    };

    attemptsHistoryRef.current.push(attempt);

    const ddaResult = ddaEngineRef.current.evaluateAttempt(attempt, attemptsHistoryRef.current);
    const nextLevel = ddaResult.nextLevel;
    setDifficultyLevel(nextLevel);

    setTimeout(() => {
      if (currentRound < totalRounds) {
        setCurrentRound(prev => prev + 1);
        generateRound(nextLevel);
      } else {
        finishGameSession();
      }
    }, 1600);
  };

  const finishGameSession = async () => {
    const attempts = attemptsHistoryRef.current;
    const correctCount = attempts.filter(a => a.isCorrect && !a.assistanceTriggered).length;
    const assistedCount = attempts.filter(a => a.assistanceTriggered).length;
    const avgResponseTimeMs = attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.responseTimeMs, 0) / attempts.length)
      : 2800;
    const totalHesitations = attempts.reduce((sum, a) => sum + a.hesitationCount, 0);

    const now = new Date();
    const hours = now.getHours();
    const timeOfDay: 'morning' | 'afternoon' | 'evening' = 
      hours < 12 ? 'morning' : hours < 17 ? 'afternoon' : 'evening';

    const session: GameSession = {
      id: `session-match-${Date.now()}`,
      patientId: DEMO_PATIENT.id,
      gameType: 'smriti_xorani_match',
      difficultyLevel,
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

  const currentTargetItem = CULTURAL_ITEMS[targetId];

  return (
    <div className="space-y-6 animate-calm-fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-warm-border p-5 shadow-warm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/patient/smriti-xorani')}
            type="button"
            className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 transition-colors"
            title="Return to Game Suite"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">
              Smriti Xorani • Motif Recognition
            </span>
            <div className="text-lg sm:text-xl font-extrabold text-stone-900 mt-0.5">
              Round {currentRound} of {totalRounds}
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            const prompt = `Please touch the ${currentTargetItem.name}. ${currentTargetItem.phoneticName}.`;
            speechService.speak(prompt);
          }}
          type="button"
          className="touch-target-lg px-4 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-bold text-sm flex items-center gap-2 transition-all shadow-sm"
        >
          <Volume2 className="w-5 h-5 text-amber-700" />
          <span>Repeat Aloud</span>
        </button>
      </div>

      {/* Target Banner */}
      <div className="bg-gradient-to-r from-amber-50 via-warm-card to-amber-50 rounded-3xl border-2 border-amber-300/80 p-6 shadow-warm text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/70 text-amber-900 text-xs sm:text-sm font-bold">
          <Sparkles className="w-4 h-4 text-amber-700" />
          <span>Find & Touch This Cultural Item</span>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl sm:text-4xl font-black text-stone-900 tracking-tight">
            {currentTargetItem.name}
          </h1>
          <div className="text-xl sm:text-2xl font-bold text-amber-800">
            {currentTargetItem.regionalName} ({currentTargetItem.phoneticName})
          </div>
        </div>

        <p className="text-stone-600 text-sm sm:text-base max-w-lg mx-auto font-medium pt-1">
          {currentTargetItem.culturalContext}
        </p>
      </div>

      {/* Options Grid */}
      <div 
        className={`grid gap-4 sm:gap-6 ${
          options.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-2'
        }`}
      >
        {options.map((optionId) => {
          const item = CULTURAL_ITEMS[optionId];
          const isFaded = fadedOptions.includes(optionId);
          const isAssistedTarget = assistedOption === optionId;

          return (
            <button
              key={optionId}
              onClick={() => handleCardClick(optionId)}
              disabled={isFaded}
              type="button"
              className={`touch-target-lg p-6 sm:p-8 rounded-3xl border-3 flex flex-col items-center justify-center text-center transition-all select-none shadow-warm ${
                isAssistedTarget
                  ? 'assist-target-glow bg-amber-50/95 scale-102 cursor-pointer'
                  : isFaded
                  ? 'distractor-faded'
                  : 'bg-white border-warm-border hover:border-amber-400 hover:shadow-warm-hover active:scale-98 cursor-pointer'
              }`}
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl flex items-center justify-center mb-4 transition-transform"
                style={{ backgroundColor: item.colorScheme.bg }}
              >
                <CulturalIcon id={item.id} className="w-20 h-20 sm:w-24 sm:h-24" />
              </div>

              <div className="text-lg sm:text-xl font-extrabold text-stone-900 leading-tight">
                {item.name}
              </div>
              <div className="text-sm sm:text-base font-bold text-amber-800 mt-1">
                {item.regionalName}
              </div>

              {isAssistedTarget && (
                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200 text-amber-900 text-xs font-extrabold animate-pulse">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Touch here (স্পৰ্শ কৰক)</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="text-center pt-2 text-stone-500 text-sm flex items-center justify-center gap-2">
        <Heart className="w-4 h-4 text-amber-600" />
        <span>No timers or penalties. Enjoy each cultural memory at your natural pace.</span>
      </div>
    </div>
  );
};
