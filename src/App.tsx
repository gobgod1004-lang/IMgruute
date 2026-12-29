import {useCallback, useEffect, useRef, useState} from 'react';
import {
  BookOpen,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import backdropImg from './assets/images/eco_tile_backdrop_1798534932335.jpg';
import mascotImg from './assets/images/mascot_poop_badge_1798534934597.jpg';
import {ConveyorStage} from './components/ConveyorStage';
import {GuideModal} from './components/GuideModal';
import {ItemSprite} from './components/ItemSprite';
import {soundEngine} from './game/audio';
import {BIN_ORDER, BINS, getItemById, getItemsForBin, pickNextItem} from './game/items';
import {loadRecords, saveRecords} from './game/storage';
import type {
  BinType,
  FloatingText,
  FlyingItem,
  GameMode,
  GameState,
  ItemId,
  Particle,
  QueuedItem,
  RoundSummary,
  SavedRecords,
} from './game/types';

const MASCOT_IMG = mascotImg;
const BACKDROP_IMG = backdropImg;

const TIMED_DURATION = 60;
const INITIAL_HEARTS = 3;
const QUEUE_SIZE = 5;
const FEVER_THRESHOLD = 10;

function createInitialQueue(): {queue: QueuedItem[]; nextUid: number} {
  const queue: QueuedItem[] = [];
  let uid = 1;
  let lastId: ItemId | undefined;
  const now = performance.now();
  for (let i = 0; i < QUEUE_SIZE; i++) {
    const def = pickNextItem(i < 2 ? 0 : i, lastId);
    queue.push({uid: uid++, def, spawnedAt: now});
    lastId = def.id;
  }
  return {queue, nextUid: uid};
}

export default function App() {
  const [records, setRecords] = useState<SavedRecords>(() => {
    const loaded = loadRecords();
    soundEngine.setMuted(loaded.muted);
    return loaded;
  });

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('TIMED');
  const [guideOpen, setGuideOpen] = useState(false);

  // Active game state
  const [queue, setQueue] = useState<QueuedItem[]>(() => createInitialQueue().queue);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feverMeter, setFeverMeter] = useState(0); // 0..FEVER_THRESHOLD
  const [isFever, setIsFever] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMED_DURATION);
  const [hearts, setHearts] = useState(INITIAL_HEARTS);
  const [itemProgress, setItemProgress] = useState(0);
  const [binCounts, setBinCounts] = useState<Record<BinType, number>>({
    COMPOST: 0,
    TOILET: 0,
    TRASH: 0,
  });

  // Feedback visuals
  const [catchingBin, setCatchingBin] = useState<BinType | null>(null);
  const [shakingBin, setShakingBin] = useState<BinType | null>(null);
  const [hintBin, setHintBin] = useState<BinType | null>(null);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [summary, setSummary] = useState<RoundSummary | null>(null);
  const [mascotFailed, setMascotFailed] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  // Mutable refs for crisp high-frequency game loop without stale closures
  const nextUidRef = useRef(QUEUE_SIZE + 1);
  const fxIdRef = useRef(1);
  const sortedCountRef = useRef(0);
  const correctCountRef = useRef(0);
  const wrongCountRef = useRef(0);
  const goldenCountRef = useRef(0);
  const missedItemsRef = useRef<ItemId[]>([]);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const feverMeterRef = useRef(0);
  const feverRef = useRef(false);
  const feverEndRef = useRef(0);
  const heartsRef = useRef(INITIAL_HEARTS);
  const timeLeftRef = useRef(TIMED_DURATION);
  const lastSecondRef = useRef(TIMED_DURATION);
  const itemElapsedRef = useRef(0);
  const queueRef = useRef<QueuedItem[]>(queue);
  const modeRef = useRef<GameMode>(mode);
  const gameStateRef = useRef<GameState>(gameState);
  const recordsRef = useRef<SavedRecords>(records);
  const binCountsRef = useRef<Record<BinType, number>>({COMPOST: 0, TOILET: 0, TRASH: 0});
  const timeoutsRef = useRef<number[]>([]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const binRefs = useRef<Record<BinType, HTMLButtonElement | null>>({
    COMPOST: null,
    TOILET: null,
    TRASH: null,
  });

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);
  useEffect(() => {
    recordsRef.current = records;
  }, [records]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current = timeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const clearAllTimeouts = useCallback(() => {
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id);
    }
    timeoutsRef.current = [];
  }, []);

  const spawnBurst = useCallback(
    (x: number, y: number, color: string, count = 10) => {
      const palette = [color, '#E5A00D', '#FCFAF5'];
      const created: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const dist = 42 + Math.random() * 68;
        created.push({
          id: fxIdRef.current++,
          x,
          y,
          tx: `${Math.round(Math.cos(angle) * dist)}px`,
          ty: `${Math.round(Math.sin(angle) * dist - 14)}px`,
          rot: `${Math.round((Math.random() - 0.5) * 240)}deg`,
          color: palette[i % palette.length],
          size: 7 + Math.floor(Math.random() * 6),
          shape: i % 3 === 0 ? 'square' : 'circle',
        });
      }
      setParticles((prev) => [...prev.slice(-36), ...created]);
      const ids = new Set(created.map((c) => c.id));
      scheduleTimeout(() => {
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 620);
    },
    [scheduleTimeout],
  );

  const spawnFloatingText = useCallback(
    (x: number, y: number, text: string, color: string, subText?: string) => {
      const id = fxIdRef.current++;
      setFloatingTexts((prev) => [...prev.slice(-8), {id, text, subText, x, y, color}]);
      scheduleTimeout(() => {
        setFloatingTexts((prev) => prev.filter((ft) => ft.id !== id));
      }, 760);
    },
    [scheduleTimeout],
  );

  const endGame = useCallback(() => {
    if (gameStateRef.current === 'GAME_OVER') return;
    gameStateRef.current = 'GAME_OVER';
    setGameState('GAME_OVER');
    soundEngine.playGameOver();

    const currentMode = modeRef.current;
    const finalScore = scoreRef.current;
    const prevBest =
      currentMode === 'TIMED' ? recordsRef.current.bestTimed : recordsRef.current.bestEndless;
    const isNewBest = finalScore > prevBest;
    const totalAttempts = correctCountRef.current + wrongCountRef.current;
    const accuracy =
      totalAttempts > 0 ? Math.round((correctCountRef.current / totalAttempts) * 100) : 0;

    const updatedRecords: SavedRecords = {
      ...recordsRef.current,
      bestTimed:
        currentMode === 'TIMED'
          ? Math.max(recordsRef.current.bestTimed, finalScore)
          : recordsRef.current.bestTimed,
      bestEndless:
        currentMode === 'ENDLESS'
          ? Math.max(recordsRef.current.bestEndless, finalScore)
          : recordsRef.current.bestEndless,
      bestCombo: Math.max(recordsRef.current.bestCombo, maxComboRef.current),
      totalSorted: recordsRef.current.totalSorted + correctCountRef.current,
    };
    setRecords(updatedRecords);
    saveRecords(updatedRecords);

    // Deduplicate missed items for clean learning summary
    const uniqueMissed = Array.from(new Set(missedItemsRef.current)).slice(0, 6);

    setSummary({
      score: finalScore,
      mode: currentMode,
      sortedCount: correctCountRef.current,
      correctCount: correctCountRef.current,
      wrongCount: wrongCountRef.current,
      bestCombo: maxComboRef.current,
      goldenCount: goldenCountRef.current,
      accuracy,
      isNewBest,
      previousBest: prevBest,
      missedItems: uniqueMissed,
    });
  }, []);

  const advanceQueue = useCallback(() => {
    const current = queueRef.current;
    const tail = current[current.length - 1];
    const nextDef = pickNextItem(sortedCountRef.current, tail?.def.id);
    const updated: QueuedItem[] = [
      ...current.slice(1),
      {uid: nextUidRef.current++, def: nextDef, spawnedAt: performance.now()},
    ];
    queueRef.current = updated;
    setQueue(updated);
    itemElapsedRef.current = 0;
    setItemProgress(0);
  }, []);

  const startGame = useCallback(
    (selectedMode?: GameMode) => {
      clearAllTimeouts();
      const m = selectedMode ?? modeRef.current;
      modeRef.current = m;
      setMode(m);
      setGuideOpen(false);

      const initial = createInitialQueue();
      nextUidRef.current = initial.nextUid;
      queueRef.current = initial.queue;
      setQueue(initial.queue);

      sortedCountRef.current = 0;
      correctCountRef.current = 0;
      wrongCountRef.current = 0;
      goldenCountRef.current = 0;
      missedItemsRef.current = [];
      scoreRef.current = 0;
      comboRef.current = 0;
      maxComboRef.current = 0;
      feverMeterRef.current = 0;
      feverRef.current = false;
      feverEndRef.current = 0;
      heartsRef.current = INITIAL_HEARTS;
      timeLeftRef.current = TIMED_DURATION;
      lastSecondRef.current = TIMED_DURATION;
      itemElapsedRef.current = 0;
      binCountsRef.current = {COMPOST: 0, TOILET: 0, TRASH: 0};

      setScore(0);
      setCombo(0);
      setFeverMeter(0);
      setIsFever(false);
      setTimeLeft(TIMED_DURATION);
      setHearts(INITIAL_HEARTS);
      setItemProgress(0);
      setBinCounts({COMPOST: 0, TOILET: 0, TRASH: 0});
      setCatchingBin(null);
      setShakingBin(null);
      setHintBin(null);
      setLastFeedback(null);
      setFlyingItems([]);
      setParticles([]);
      setFloatingTexts([]);
      setSummary(null);

      gameStateRef.current = 'PLAYING';
      setGameState('PLAYING');
      soundEngine.unlock();
      soundEngine.playStart();
    },
    [clearAllTimeouts],
  );

  const togglePause = useCallback(() => {
    if (gameStateRef.current === 'PLAYING') {
      gameStateRef.current = 'PAUSED';
      setGameState('PAUSED');
    } else if (gameStateRef.current === 'PAUSED') {
      setGuideOpen(false);
      gameStateRef.current = 'PLAYING';
      setGameState('PLAYING');
    }
  }, []);

  const toggleMute = useCallback(() => {
    const nextMuted = !recordsRef.current.muted;
    soundEngine.setMuted(nextMuted);
    const updated = {...recordsRef.current, muted: nextMuted};
    setRecords(updated);
    saveRecords(updated);
  }, []);

  const handleSort = useCallback(
    (chosenBin: BinType) => {
      if (gameStateRef.current !== 'PLAYING') return;
      const active = queueRef.current[0];
      if (!active) return;

      const stageRect = stageRef.current?.getBoundingClientRect();
      const spotRect = spotlightRef.current?.getBoundingClientRect();
      const binRect = binRefs.current[chosenBin]?.getBoundingClientRect();

      const startX = spotRect && stageRect ? spotRect.left - stageRect.left + spotRect.width / 2 : 200;
      const startY = spotRect && stageRect ? spotRect.top - stageRect.top + spotRect.height / 2 : 220;
      const endX = binRect && stageRect ? binRect.left - stageRect.left + binRect.width / 2 : startX;
      const endY = binRect && stageRect ? binRect.top - stageRect.top + 38 : startY + 140;

      const isGolden = active.def.bin === 'ANY';
      const isCorrect = isGolden || active.def.bin === chosenBin;

      if (isCorrect) {
        sortedCountRef.current += 1;
        correctCountRef.current += 1;
        comboRef.current += 1;
        if (comboRef.current > maxComboRef.current) {
          maxComboRef.current = comboRef.current;
        }

        // Update fever gauge cleanly via ref
        let nowFever = feverRef.current;
        if (!nowFever) {
          const boost = isGolden ? 3 : 1;
          const nextMeter = Math.min(FEVER_THRESHOLD, feverMeterRef.current + boost);
          feverMeterRef.current = nextMeter;
          if (nextMeter >= FEVER_THRESHOLD) {
            feverRef.current = true;
            feverEndRef.current = performance.now() + 8000;
            nowFever = true;
            setIsFever(true);
            setFeverMeter(FEVER_THRESHOLD);
            soundEngine.playFeverStart();
            spawnFloatingText(startX, startY - 76, '피버 타임 x2!', '#B57B05');
          } else {
            setFeverMeter(nextMeter);
          }
        } else if (isGolden) {
          // Extend fever slightly on golden poop
          feverEndRef.current += 2000;
        }

        const multiplier = nowFever ? 2 : comboRef.current >= 5 ? 1.5 : 1;
        const gained = Math.round(active.def.points * multiplier);
        scoreRef.current += gained;
        setScore(scoreRef.current);
        setCombo(comboRef.current);

        const updatedBinCounts = {
          ...binCountsRef.current,
          [chosenBin]: binCountsRef.current[chosenBin] + 1,
        };
        binCountsRef.current = updatedBinCounts;
        setBinCounts(updatedBinCounts);

        if (isGolden) {
          goldenCountRef.current += 1;
          soundEngine.playGolden();
        } else {
          soundEngine.playCorrect(chosenBin, comboRef.current);
        }

        // Flying animation
        const fUid = fxIdRef.current++;
        setFlyingItems((prev) => [
          ...prev,
          {
            uid: fUid,
            def: active.def,
            targetBin: chosenBin,
            isCorrect: true,
            startX,
            startY,
            fx: endX - startX,
            fy: endY - startY,
            frot: chosenBin === 'COMPOST' ? -28 : chosenBin === 'TRASH' ? 28 : 0,
          },
        ]);
        scheduleTimeout(() => {
          setFlyingItems((prev) => prev.filter((fi) => fi.uid !== fUid));
        }, 320);

        // Bin catch pulse & burst
        setCatchingBin(chosenBin);
        setHintBin(null);
        setLastFeedback(null);
        scheduleTimeout(() => {
          setCatchingBin((curr) => (curr === chosenBin ? null : curr));
        }, 280);

        spawnBurst(endX, endY, isGolden ? '#E5A00D' : BINS[chosenBin].accent, isGolden ? 16 : 9);
        spawnFloatingText(
          endX,
          endY - 18,
          `+${gained}`,
          isGolden ? '#B57B05' : BINS[chosenBin].dark,
          isGolden ? '행운의 황금 똥!' : comboRef.current >= 3 ? `${comboRef.current} 콤보` : undefined,
        );

        advanceQueue();
      } else {
        // Wrong bin!
        wrongCountRef.current += 1;
        comboRef.current = 0;
        setCombo(0);
        if (!feverRef.current) {
          feverMeterRef.current = Math.max(0, feverMeterRef.current - 3);
          setFeverMeter(feverMeterRef.current);
        }
        missedItemsRef.current.push(active.def.id);
        soundEngine.playWrong();

        const correctBin = active.def.bin as BinType;
        setShakingBin(chosenBin);
        setHintBin(correctBin);
        setLastFeedback(`${active.def.name}은(는) ${BINS[correctBin].label}으로!`);

        scheduleTimeout(() => {
          setShakingBin((curr) => (curr === chosenBin ? null : curr));
        }, 360);
        scheduleTimeout(() => {
          setHintBin((curr) => (curr === correctBin ? null : curr));
        }, 900);

        spawnFloatingText(endX, endY - 18, '앗, 오답!', '#B35217', `${BINS[correctBin].label} 정답`);

        if (modeRef.current === 'ENDLESS') {
          heartsRef.current -= 1;
          setHearts(heartsRef.current);
          advanceQueue();
          if (heartsRef.current <= 0) {
            scheduleTimeout(() => endGame(), 220);
          }
        } else {
          // Timed mode: slight penalty (-1s) so accuracy matters too
          timeLeftRef.current = Math.max(0, timeLeftRef.current - 1);
          setTimeLeft(Math.ceil(timeLeftRef.current));
        }
      }
    },
    [advanceQueue, endGame, scheduleTimeout, spawnBurst, spawnFloatingText],
  );

  // Main requestAnimationFrame loop (timers, fever countdown, endless item patience)
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (gameStateRef.current !== 'PLAYING') return;

      // Fever expiration check
      if (feverRef.current) {
        const remaining = Math.max(0, feverEndRef.current - now);
        const ratioVal = (remaining / 8000) * FEVER_THRESHOLD;
        feverMeterRef.current = ratioVal;
        setFeverMeter(ratioVal);
        if (remaining <= 0) {
          feverRef.current = false;
          feverMeterRef.current = 0;
          setIsFever(false);
          setFeverMeter(0);
        }
      }

      if (modeRef.current === 'TIMED') {
        timeLeftRef.current = Math.max(0, timeLeftRef.current - dt);
        const ceilSec = Math.ceil(timeLeftRef.current);
        if (ceilSec !== lastSecondRef.current) {
          lastSecondRef.current = ceilSec;
          setTimeLeft(ceilSec);
          if (ceilSec > 0 && ceilSec <= 5) {
            soundEngine.playTick();
          }
        }
        if (timeLeftRef.current <= 0) {
          endGame();
          return;
        }
      } else {
        // Endless item patience timer speeds up steadily as score rises
        const duration = Math.max(1.75, 4.9 - sortedCountRef.current * 0.065);
        itemElapsedRef.current += dt;
        const progress = Math.min(1, itemElapsedRef.current / duration);
        setItemProgress(progress);

        if (progress >= 1) {
          const active = queueRef.current[0];
          if (active && active.def.bin !== 'ANY') {
            missedItemsRef.current.push(active.def.id);
            setLastFeedback(`${active.def.name} 시간 초과! (${BINS[active.def.bin].label})`);
          } else {
            setLastFeedback('시간 초과! 더 서둘러요!');
          }
          wrongCountRef.current += 1;
          comboRef.current = 0;
          setCombo(0);
          heartsRef.current -= 1;
          setHearts(heartsRef.current);
          soundEngine.playWrong();
          advanceQueue();
          if (heartsRef.current <= 0) {
            endGame();
            return;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [gameState, advanceQueue, endGame]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      if (guideOpen && e.key === 'Escape') {
        setGuideOpen(false);
        return;
      }

      if (gameStateRef.current === 'PLAYING') {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === '1') {
          e.preventDefault();
          handleSort('COMPOST');
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S' || e.key === '2') {
          e.preventDefault();
          handleSort('TOILET');
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === '3') {
          e.preventDefault();
          handleSort('TRASH');
        } else if (e.key === ' ' || e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          togglePause();
        }
      } else if (gameStateRef.current === 'PAUSED') {
        if (e.key === ' ' || e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          togglePause();
        }
      } else if (gameStateRef.current === 'TITLE_MENU' && !guideOpen && e.key === 'Enter') {
        e.preventDefault();
        startGame(modeRef.current);
      } else if (gameStateRef.current === 'GAME_OVER' && !guideOpen && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startGame(modeRef.current);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guideOpen, handleSort, startGame, togglePause]);

  // Clear pending timeouts on unmount
  useEffect(() => {
    return () => clearAllTimeouts();
  }, [clearAllTimeouts]);

  const totalSortedThisRun = binCounts.COMPOST + binCounts.TOILET + binCounts.TRASH;
  const speedLevel = Math.min(7, Math.floor(totalSortedThisRun / 6));
  const bestForCurrentMode = mode === 'TIMED' ? records.bestTimed : records.bestEndless;

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F6F3EC] text-[#2B221B]">
      {/* Sunlit tile backdrop */}
      {!backdropFailed && (
        <img
          src={BACKDROP_IMG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-55"
        />
      )}
      <div
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#F6F3EC]/50 via-[#F6F3EC]/35 to-[#EAE3D5]/75"
        aria-hidden="true"
      />

      {/* Top Header Bar (Clean single row) */}
      <header className="relative z-20 flex items-center justify-between gap-4 border-b border-[#2B221B]/12 bg-[#FCFAF5]/85 backdrop-blur-sm px-4 sm:px-8 py-3">
        <button
          type="button"
          onClick={() => {
            clearAllTimeouts();
            gameStateRef.current = 'TITLE_MENU';
            setGameState('TITLE_MENU');
          }}
          className="font-display text-xl sm:text-2xl tracking-tight text-[#2B221B] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
        >
          똥 분리수거 대작전
        </button>

        {/* Center live HUD during gameplay */}
        {gameState === 'PLAYING' || gameState === 'PAUSED' ? (
          <div className="flex items-center gap-4 sm:gap-7 font-mono-num">
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="text-xs text-[#6B5D52] hidden sm:inline">점수</span>
              <span className="font-display text-xl sm:text-2xl text-[#2B221B]">{score}</span>
            </div>

            {mode === 'TIMED' ? (
              <div
                className={`flex items-center gap-1.5 whitespace-nowrap ${
                  timeLeft <= 10 ? 'text-[#B35217] animate-urgent-tick' : 'text-[#2B221B]'
                }`}
              >
                <Timer className="h-4 w-4 shrink-0" />
                <span className="font-display text-xl sm:text-2xl">{timeLeft}초</span>
              </div>
            ) : (
              <div className="flex items-center gap-1" aria-label={`남은 목숨 ${hearts}개`}>
                {Array.from({length: INITIAL_HEARTS}).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`h-5 w-5 transition-transform duration-150 ${
                      idx < hearts
                        ? 'fill-[#D94527] text-[#2B221B] scale-100'
                        : 'fill-transparent text-[#2B221B]/25 scale-90'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-3 text-xs text-[#6B5D52] whitespace-nowrap">
            <span>최고 점수 {bestForCurrentMode}</span>
            <span aria-hidden="true">·</span>
            <span>최고 콤보 {records.bestCombo}</span>
            <span aria-hidden="true">·</span>
            <span>누적 분류 {records.totalSorted}개</span>
          </div>
        )}

        {/* Right utility actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border-2 border-[#2B221B] bg-[#FCFAF5] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#2B221B] hover:bg-[#EAE3D5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            <span>도감</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#2B221B] bg-[#FCFAF5] text-[#2B221B] hover:bg-[#EAE3D5] transition-colors shrink-0 cursor-pointer"
            aria-label={records.muted ? '소리 켜기' : '소리 끄기'}
          >
            {records.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
            <button
              type="button"
              onClick={togglePause}
              className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#2B221B] bg-[#FCFAF5] text-[#2B221B] hover:bg-[#EAE3D5] transition-colors shrink-0 cursor-pointer"
              aria-label={gameState === 'PAUSED' ? '계속하기' : '일시정지'}
            >
              {gameState === 'PAUSED' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex flex-1 flex-col">
        {gameState === 'TITLE_MENU' && (
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 sm:px-8 py-8 sm:py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
              {/* Left: Title + Mode Selector + Start CTA */}
              <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
                <p className="text-sm font-medium text-[#2D8A56] mb-2">
                  초스피드 친환경 분류 아케이드
                </p>
                <h1 className="font-display text-5xl sm:text-6xl leading-[1.08] text-[#2B221B] [text-wrap:balance]">
                  똥 분리수거 대작전
                </h1>
                <p className="mt-4 max-w-lg text-base sm:text-lg leading-relaxed text-[#6B5D52]">
                  컨베이어 벨트를 타고 내려오는 배설물을 퇴비함, 변기통, 일반쓰레기통으로 빠르게 분류하세요.
                </p>

                {/* Mode segmented switch */}
                <div className="mt-6 inline-flex items-center gap-1 rounded-2xl border-2 border-[#2B221B] bg-[#EAE3D5] p-1">
                  <button
                    type="button"
                    onClick={() => setMode('TIMED')}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mode === 'TIMED'
                        ? 'bg-[#FCFAF5] text-[#2B221B] shadow-[0_2px_0_#2B221B]'
                        : 'text-[#6B5D52] hover:text-[#2B221B]'
                    }`}
                  >
                    타임 어택 · 60초
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('ENDLESS')}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mode === 'ENDLESS'
                        ? 'bg-[#FCFAF5] text-[#2B221B] shadow-[0_2px_0_#2B221B]'
                        : 'text-[#6B5D52] hover:text-[#2B221B]'
                    }`}
                  >
                    무한 도전 · 하트 3개
                  </button>
                </div>

                {/* Primary CTA + Secondary Guide link */}
                <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                  <button
                    type="button"
                    onClick={() => startGame(mode)}
                    className="inline-flex items-center gap-2.5 rounded-2xl border-[3px] border-[#2B221B] bg-[#2D8A56] px-8 py-3.5 font-display text-2xl text-white shadow-[0_6px_0_#2B221B] hover:-translate-y-0.5 hover:bg-[#26784A] active:translate-y-1 active:shadow-[0_2px_0_#2B221B] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="h-6 w-6 fill-current" />
                    <span>게임 시작</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="inline-flex items-center gap-1.5 py-2 px-1 text-sm font-semibold text-[#2B221B] underline decoration-[#2B221B]/35 underline-offset-4 hover:decoration-[#2B221B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    분류 규칙 전체 보기
                  </button>
                </div>

                {/* Compact records strip on mobile */}
                <div className="mt-6 flex sm:hidden items-center gap-2 text-xs text-[#6B5D52]">
                  <span>최고 {bestForCurrentMode}점</span>
                  <span aria-hidden="true">·</span>
                  <span>최고 {records.bestCombo}콤보</span>
                </div>
              </div>

              {/* Right: Generated Mascot Emblem */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="relative flex items-center justify-center w-64 h-64 sm:w-80 sm:h-80 rounded-[36px] border-[3px] border-[#2B221B] bg-[#F7F3E9] shadow-[0_10px_0_#2B221B] overflow-hidden animate-mascot-float">
                  {!mascotFailed ? (
                    <img
                      src={MASCOT_IMG}
                      alt="새싹을 단 귀여운 똥 분리수거 마스코트"
                      referrerPolicy="no-referrer"
                      onError={() => setMascotFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ItemSprite id="golden_poop" className="w-44 h-44" />
                  )}
                </div>
              </div>
            </div>

            {/* 3-Column Visual Quick Guide */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-[#2B221B]/12 pt-7">
              {BIN_ORDER.map((binType) => {
                const meta = BINS[binType];
                const samples = getItemsForBin(binType).slice(0, 2);
                return (
                  <div
                    key={binType}
                    className="flex flex-col rounded-2xl border-2 border-[#2B221B] bg-[#FCFAF5] p-4 shadow-[0_4px_0_#2B221B]"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#2B221B]/10">
                      <span className="font-display text-xl" style={{color: meta.dark}}>
                        {meta.label}
                      </span>
                      <span className="text-xs font-mono-num text-[#6B5D52]">
                        {meta.keyHint} / {meta.altKey}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#6B5D52]">{meta.shortRule}</p>
                    <div className="mt-3 flex items-center gap-3">
                      {samples.map((s) => (
                        <div key={s.id} className="flex items-center gap-1.5 min-w-0">
                          <ItemSprite id={s.id} className="w-11 h-11 shrink-0" />
                          <span className="text-xs font-semibold text-[#2B221B] whitespace-nowrap">
                            {s.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <ConveyorStage
            mode={mode}
            queue={queue}
            isFever={isFever}
            feverRatio={feverMeter / FEVER_THRESHOLD}
            combo={combo}
            speedLevel={speedLevel}
            itemProgress={itemProgress}
            binCounts={binCounts}
            catchingBin={catchingBin}
            shakingBin={shakingBin}
            hintBin={hintBin}
            lastFeedback={lastFeedback}
            flyingItems={flyingItems}
            particles={particles}
            floatingTexts={floatingTexts}
            isPaused={gameState === 'PAUSED'}
            stageRef={stageRef}
            binRefs={binRefs}
            spotlightRef={spotlightRef}
            onSort={handleSort}
          />
        )}

        {/* Pause Overlay */}
        {gameState === 'PAUSED' && !guideOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B221B]/45 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-sm rounded-2xl border-[3px] border-[#2B221B] bg-[#FCFAF5] p-6 text-center shadow-[0_10px_0_#2B221B]">
              <h2 className="font-display text-3xl text-[#2B221B]">잠깐 쉬어가는 중</h2>
              <p className="mt-2 text-sm text-[#6B5D52]">
                현재 점수 <span className="font-mono-num font-bold text-[#2B221B]">{score}점</span> · 콤보{' '}
                <span className="font-mono-num font-bold text-[#2B221B]">{combo}</span>
              </p>
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#2B221B] bg-[#2D8A56] py-3 font-display text-xl text-white shadow-[0_4px_0_#2B221B] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-transform cursor-pointer"
                >
                  <Play className="h-5 w-5 fill-current" />
                  <span>계속하기</span>
                </button>
                <button
                  type="button"
                  onClick={() => startGame(mode)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#2B221B] bg-[#F6F3EC] py-2.5 font-semibold text-sm text-[#2B221B] hover:bg-[#EAE3D5] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>처음부터 다시하기</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAllTimeouts();
                    gameStateRef.current = 'TITLE_MENU';
                    setGameState('TITLE_MENU');
                  }}
                  className="py-2 text-sm font-medium text-[#6B5D52] hover:text-[#2B221B] transition-colors cursor-pointer"
                >
                  타이틀 화면으로
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Summary Modal */}
        {gameState === 'GAME_OVER' && summary && (
          <div className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-8">
            <div className="w-full rounded-[28px] border-[3px] border-[#2B221B] bg-[#FCFAF5] p-6 sm:p-8 shadow-[0_12px_0_#2B221B]">
              <div className="text-center">
                <p className="text-xs sm:text-sm font-medium text-[#6B5D52]">
                  {summary.mode === 'TIMED' ? '타임 어택 종료' : '무한 도전 종료'}
                </p>
                <h2 className="mt-1 font-display text-4xl sm:text-5xl text-[#2B221B]">
                  {summary.isNewBest ? '최고 기록 경신!' : '분리수거 완료!'}
                </h2>
                <div className="mt-4 flex items-center justify-center gap-2.5">
                  {summary.isNewBest && <Trophy className="h-7 w-7 text-[#E5A00D]" />}
                  <span className="font-display font-mono-num text-5xl sm:text-6xl text-[#2D8A56]">
                    {summary.score}
                  </span>
                  <span className="font-display text-2xl text-[#6B5D52]">점</span>
                </div>
              </div>

              {/* Clean numeric breakdown */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-[#2B221B]/12 py-4 text-center">
                <div>
                  <div className="text-xs text-[#6B5D52]">분류 성공</div>
                  <div className="mt-1 font-display font-mono-num text-2xl text-[#2B221B]">
                    {summary.correctCount}개
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6B5D52]">정확도</div>
                  <div className="mt-1 font-display font-mono-num text-2xl text-[#2B221B]">
                    {summary.accuracy}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6B5D52]">최고 콤보</div>
                  <div className="mt-1 font-display font-mono-num text-2xl text-[#2B221B]">
                    {summary.bestCombo}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6B5D52]">황금 똥</div>
                  <div className="mt-1 font-display font-mono-num text-2xl text-[#B57B05]">
                    {summary.goldenCount}개
                  </div>
                </div>
              </div>

              {/* Missed item review so player learns for the next round */}
              {summary.missedItems.length > 0 && (
                <div className="mt-5">
                  <div className="text-xs font-semibold text-[#6B5D52] mb-2">
                    헷갈렸던 항목 다시 보기
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {summary.missedItems.map((id) => {
                      const def = getItemById(id);
                      if (!def || def.bin === 'ANY') return null;
                      const bMeta = BINS[def.bin];
                      return (
                        <div
                          key={id}
                          className="flex items-center gap-2.5 rounded-xl border border-[#2B221B]/20 bg-white px-3 py-2"
                        >
                          <ItemSprite id={id} className="w-10 h-10 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#2B221B] truncate">
                              {def.name}
                            </div>
                            <div className="text-[11px] font-semibold" style={{color: bMeta.dark}}>
                              정답: {bMeta.label}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Replay actions */}
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => startGame(summary.mode)}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border-[3px] border-[#2B221B] bg-[#2D8A56] px-8 py-3 font-display text-xl text-white shadow-[0_5px_0_#2B221B] hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_1px_0_#2B221B] transition-all whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span>다시 도전</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAllTimeouts();
                    gameStateRef.current = 'TITLE_MENU';
                    setGameState('TITLE_MENU');
                  }}
                  className="inline-flex w-full sm:w-auto items-center justify-center rounded-2xl border-2 border-[#2B221B] bg-[#F6F3EC] px-6 py-3 font-semibold text-sm text-[#2B221B] hover:bg-[#EAE3D5] transition-colors whitespace-nowrap cursor-pointer"
                >
                  모드 선택으로
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <GuideModal isOpen={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
