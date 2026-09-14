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
import { Volume2, Sparkles, Heart, ArrowLeft, RefreshCw, CheckCircle2 } from 'lucide-react';

interface CardItem {
  uid: string;
  itemId: CulturalItemId;
  isFlipped: boolean;
  isMatched: boolean;
}

export const CulturalPairMatchPage: React.FC = () => {
  const navigate = useNavigate();
  const ddaEngineRef = useRef(new DynamicDifficultyEngine(1));

  // Game state
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairsCount, setMatchedPairsCount] = useState(0);
  const [totalPairs, setTotalPairs] = useState(2); // 2 pairs (4 cards) at level 1; 3 pairs (6 cards) at level 2+
  const [assistedUids, setAssistedUids] = useState<string[]>([]);
  const [difficultyLevel, setDifficultyLevel] = useState<1 | 2 | 3 | 4>(1);

  // Interaction telemetry
  const roundStartTimeRef = useRef<number>(Date.now());
  const hesitationCountRef = useRef<number>(0);
  const assistanceTriggeredRef = useRef<boolean>(false);
  const attemptsHistoryRef = useRef<GameAttempt[]>([]);
  const isProcessingRef = useRef<boolean>(false);
  const hesitationTimerRef = useRef<any>(null);

  const initializeGame = (level: 1 | 2 | 3 | 4) => {
    isProcessingRef.current = false;
    assistanceTriggeredRef.current = false;
    hesitationCountRef.current = 0;
    setAssistedUids([]);
    setFlippedUids([]);
    setMatchedPairsCount(0);

    const pairCount = level === 1 ? 2 : 3;
    setTotalPairs(pairCount);

    const availableKeys: CulturalItemId[] = ['muga_silk', 'tea_leaves', 'majuli_mask', 'kaziranga_rhino', 'jaapi', 'gamosa'];
    const shuffledKeys = [...availableKeys].sort(() => 0.5 - Math.random()).slice(0, pairCount);

    const deck: CardItem[] = [];
    shuffledKeys.forEach((key) => {
      deck.push({ uid: `${key}-1`, itemId: key, isFlipped: false, isMatched: false });
      deck.push({ uid: `${key}-2`, itemId: key, isFlipped: false, isMatched: false });
    });

    const shuffledDeck = deck.sort(() => 0.5 - Math.random());
    setCards(shuffledDeck);
    roundStartTimeRef.current = Date.now();

    speechService.speak(
      "Welcome to Paat-Xonjok, the cultural pair matching game. Touch any card to reveal the pattern, then find its matching partner."
    );

    resetHesitationTimer(shuffledDeck);
  };

  const resetHesitationTimer = (currentCards: CardItem[]) => {
    if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current);
    hesitationTimerRef.current = setTimeout(() => {
      const unmatched = currentCards.filter(c => !c.isMatched);
      if (unmatched.length >= 2) {
        hesitationCountRef.current++;
        assistanceTriggeredRef.current = true;
        const targetId = unmatched[0].itemId;
        const pairUids = unmatched.filter(c => c.itemId === targetId).map(c => c.uid);
        setAssistedUids(pairUids);
        bambooAudio.playGentleAssistanceTone();
        speechService.speak(
          `Look at the golden glowing cards. They are matching partners. Touch them gently.`
        );
      }
    }, 9000);
  };

  useEffect(() => {
    initializeGame(difficultyLevel);
    return () => {
      if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current);
      speechService.stop();
    };
  }, []);

  const handleCardClick = (card: CardItem) => {
    if (isProcessingRef.current || card.isFlipped || card.isMatched) return;

    bambooAudio.playSoftClick();

    const updatedCards = cards.map(c => c.uid === card.uid ? { ...c, isFlipped: true } : c);
    setCards(updatedCards);
    const newFlipped = [...flippedUids, card.uid];
    setFlippedUids(newFlipped);

    if (newFlipped.length === 1) {
      return;
    }

    if (newFlipped.length === 2) {
      if (hesitationTimerRef.current) clearTimeout(hesitationTimerRef.current);
      isProcessingRef.current = true;

      const card1 = updatedCards.find(c => c.uid === newFlipped[0])!;
      const card2 = updatedCards.find(c => c.uid === newFlipped[1])!;
      const isMatch = card1.itemId === card2.itemId;
      const responseTimeMs = Date.now() - roundStartTimeRef.current;

      const attempt: GameAttempt = {
        attemptIndex: attemptsHistoryRef.current.length,
        targetItemId: card1.itemId,
        presentedOptionIds: [card1.itemId, card2.itemId],
        selectedItemId: card2.itemId,
        isCorrect: isMatch,
        responseTimeMs,
        hesitationCount: hesitationCountRef.current,
        assistanceTriggered: assistanceTriggeredRef.current,
        timestamp: new Date().toISOString(),
      };
      attemptsHistoryRef.current.push(attempt);

      if (isMatch) {
        bambooAudio.playBambooChime(true);
        setAssistedUids([]);

        const matchedCards = updatedCards.map(c => 
          c.uid === card1.uid || c.uid === card2.uid 
            ? { ...c, isMatched: true, isFlipped: true } 
            : c
        );
        setCards(matchedCards);
        setFlippedUids([]);
        isProcessingRef.current = false;

        const newMatchedCount = matchedPairsCount + 1;
        setMatchedPairsCount(newMatchedCount);

        if (newMatchedCount >= totalPairs) {
          try {
            confetti({
              particleCount: 36,
              spread: 65,
              origin: { y: 0.65 },
              colors: ['#D97706', '#15803D', '#F59E0B'],
            });
          } catch {}

          setTimeout(() => {
            finishGameSession();
          }, 1800);
        } else {
          roundStartTimeRef.current = Date.now();
          resetHesitationTimer(matchedCards);
        }
      } else {
        setTimeout(() => {
          const resetFlipped = updatedCards.map(c => 
            c.uid === card1.uid || c.uid === card2.uid 
              ? { ...c, isFlipped: false } 
              : c
          );
          setCards(resetFlipped);
          setFlippedUids([]);
          isProcessingRef.current = false;
          roundStartTimeRef.current = Date.now();
          resetHesitationTimer(resetFlipped);
        }, 1200);
      }
    }
  };

  const finishGameSession = async () => {
    const attempts = attemptsHistoryRef.current;
    const correctCount = attempts.filter(a => a.isCorrect && !a.assistanceTriggered).length;
    const assistedCount = attempts.filter(a => a.assistanceTriggered).length;
    const avgResponseTimeMs = attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.responseTimeMs, 0) / attempts.length)
      : 3200;
    const totalHesitations = attempts.reduce((sum, a) => sum + a.hesitationCount, 0);

    const now = new Date();
    const hours = now.getHours();
    const timeOfDay: 'morning' | 'afternoon' | 'evening' = 
      hours < 12 ? 'morning' : hours < 17 ? 'afternoon' : 'evening';

    const session: GameSession = {
      id: `session-pairs-${Date.now()}`,
      patientId: DEMO_PATIENT.id,
      gameType: 'smriti_xorani_pairs',
      difficultyLevel,
      totalRounds: totalPairs,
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
      {/* Top Header */}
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
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">
              Smriti Xorani • Paat-Xonjok (পাত-সংযোগ)
            </span>
            <div className="text-lg sm:text-xl font-black text-stone-900 mt-0.5">
              Cultural Pair Matching • {matchedPairsCount} of {totalPairs} Pairs Found
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            speechService.speak("Touch any card to reveal the pattern, then find its matching partner.");
          }}
          type="button"
          className="touch-target-lg px-4 py-2 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-bold text-sm flex items-center gap-2 transition-all shadow-sm"
        >
          <Volume2 className="w-5 h-5 text-amber-700" />
          <span className="hidden sm:inline">Repeat Voice</span>
        </button>
      </div>

      {/* Gentle Reassurance & Instructions Banner */}
      <div className="bg-gradient-to-r from-amber-50 via-warm-card to-emerald-50 rounded-3xl border-2 border-amber-300/80 p-5 text-center space-y-1 shadow-sm">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200 text-amber-900 text-xs font-extrabold">
          <Sparkles className="w-3.5 h-3.5 text-amber-700" />
          <span>Visuospatial Memory Exercise</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-stone-900">
          Find The Matching Cultural Pairs
        </h1>
        <p className="text-stone-600 text-sm max-w-lg mx-auto font-medium">
          যোৰ মিলাওক • Take your time. Flip two cards to discover matching regional treasures.
        </p>
      </div>

      {/* TACTILE 3D FLIP CARD GRID */}
      <div className={`grid gap-4 sm:gap-6 ${totalPairs === 2 ? 'grid-cols-2 max-w-xl mx-auto' : 'grid-cols-2 sm:grid-cols-3'}`}>
        {cards.map((card) => {
          const item = CULTURAL_ITEMS[card.itemId];
          const isAssisted = assistedUids.includes(card.uid);
          const showFace = card.isFlipped || card.isMatched;

          return (
            <div
              key={card.uid}
              onClick={() => handleCardClick(card)}
              className={`perspective-1000 select-none cursor-pointer h-52 sm:h-60 rounded-3xl ${
                card.isMatched ? 'cursor-default pointer-events-none' : ''
              }`}
            >
              <div
                className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${
                  showFace ? 'rotate-y-180' : ''
                }`}
              >
                {/* CARD BACK: TRADITIONAL ASSAMESE WOVEN TEXTILE BACKING */}
                <div
                  className={`absolute inset-0 backface-hidden rounded-3xl p-5 flex flex-col items-center justify-center text-center shadow-warm border-3 transition-all ${
                    isAssisted
                      ? 'assist-target-glow bg-gradient-to-br from-amber-500 to-amber-700 border-amber-400'
                      : 'bg-gradient-to-br from-amber-700 via-amber-800 to-stone-900 border-amber-500 hover:border-amber-300 hover:shadow-warm-hover'
                  }`}
                >
                  {/* Traditional Woven Motif Diamond Backing */}
                  <div className="w-20 h-20 rounded-2xl bg-white/10 border-2 border-white/25 flex items-center justify-center mb-3 shadow-inner">
                    <svg viewBox="0 0 60 60" fill="none" className="w-12 h-12 text-amber-200">
                      <polygon points="30,6 54,30 30,54 6,30" stroke="currentColor" strokeWidth="3" fill="none" />
                      <circle cx="30" cy="30" r="6" fill="currentColor" />
                      <circle cx="30" cy="30" r="14" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
                    </svg>
                  </div>
                  <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-amber-200">
                    Touch To Flip
                  </span>
                  <span className="text-[11px] text-amber-100/70 font-semibold mt-0.5">
                    স্পৰ্শ কৰক
                  </span>

                  {isAssisted && (
                    <div className="mt-2 px-2.5 py-0.5 rounded-full bg-amber-300 text-amber-950 font-extrabold text-[11px] animate-pulse">
                      Matching Pair
                    </div>
                  )}
                </div>

                {/* CARD FRONT: CULTURAL ARTIFACT VECTOR FACE */}
                <div
                  className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl p-4 flex flex-col items-center justify-center text-center shadow-warm border-3 transition-all ${
                    card.isMatched
                      ? 'bg-emerald-50/95 border-emerald-500 shadow-emerald-500/10'
                      : 'bg-white border-amber-400'
                  }`}
                >
                  <div
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl flex items-center justify-center mb-2 shadow-sm"
                    style={{ backgroundColor: item.colorScheme.bg }}
                  >
                    <CulturalIcon id={item.id} className="w-20 h-20 sm:w-24 sm:h-24" />
                  </div>

                  <span className="font-black text-stone-900 text-base sm:text-lg leading-tight">
                    {item.name}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-amber-800 mt-0.5">
                    {item.regionalName}
                  </span>

                  {card.isMatched && (
                    <div className="mt-1 flex items-center gap-1 text-emerald-700 text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Matched! (মিলিত)</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reassurance Footer */}
      <div className="text-center text-stone-500 text-xs flex items-center justify-center gap-2 pt-2">
        <Heart className="w-4 h-4 text-amber-600" />
        <span>No timers or penalties. Enjoy finding each pair at your natural pace.</span>
      </div>
    </div>
  );
};
