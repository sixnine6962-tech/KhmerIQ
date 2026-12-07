import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Infinity as InfinityIcon,
  LogOut,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  ArrowRight,
  AlertTriangle,
  Puzzle,
  GraduationCap,
  SpellCheck,
  Copy,
  Check,
  Award,
  Info,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import { KHMER_LEVELS, shuffleCards } from '../data/levels.ts';
import type { KhmerPuzzleLevel, PictogramCard } from '../data/levels.ts';
import { KHMER_QUIZ_QUESTIONS } from '../data/quizQuestions.ts';
import { KHMER_SPELLING_WORDS } from '../data/spellingWords.ts';
import { interpolate } from '../i18n/translations.ts';
import type { AuthUser, GameMode, GameState, TimerConfig } from '../types.ts';
import {
  buildSmartDeck,
  markCompletedId,
  readCompletedIds,
} from '../utils/shuffleEngine.ts';
import { soundEngine } from '../utils/sound.ts';
import {
  buildShareScoreMessage,
  copyTextToClipboard,
  getKhmerRankInfo,
} from '../utils/achievements.ts';
import KbachCorners from './KbachCorners.tsx';
import KhmerIQLogo from './KhmerIQLogo.tsx';
import TimerModal from './TimerModal.tsx';
import QuizMode from './QuizMode.tsx';
import SpellingMode from './SpellingMode.tsx';
import LeaderboardModal from './LeaderboardModal.tsx';

interface GameBoardProps {
  user: AuthUser;
  authToken: string;
  onUserUpdate: (user: AuthUser) => void;
  onLogout: () => void;
}

interface PointerDragState {
  card: PictogramCard;
  source: { type: 'dock' } | { type: 'slot'; index: number };
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  active: boolean;
}

const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

function formatLocalNumber(num: number, lang: string): string {
  if (lang !== 'km') return String(num);
  return String(num)
    .split('')
    .map((ch) => KHMER_DIGITS[Number(ch)] ?? ch)
    .join('');
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function GameBoard({ user, authToken, onUserUpdate, onLogout }: GameBoardProps) {
  const { t, language, triggerConfetti, setAboutOpen, soundEnabled, toggleSound } =
    useAppSettings();

  const [gameMode, setGameMode] = useState<GameMode>('pictogram');
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [levelIndex, setLevelIndex] = useState(0);
  const [score, setScore] = useState(user.highScore || 0);

  const [timerConfig, setTimerConfig] = useState<TimerConfig>({
    mode: 'custom',
    seconds: 60,
  });
  const [timeLeft, setTimeLeft] = useState(60);
  const [timerModalOpen, setTimerModalOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [copiedScore, setCopiedScore] = useState(false);

  const [completedLocalIds, setCompletedLocalIds] = useState<number[]>(() =>
    readCompletedIds('pictogram', user.completedLevels)
  );
  const [sessionDeck, setSessionDeck] = useState<KhmerPuzzleLevel[]>(() =>
    buildSmartDeck(KHMER_LEVELS, 'pictogram', {
      extraCompletedIds: user.completedLevels,
    })
  );

  const mergedCompletedIds = useMemo(
    () => Array.from(new Set([...completedLocalIds, ...user.completedLevels])),
    [completedLocalIds, user.completedLevels]
  );

  const currentLevel: KhmerPuzzleLevel = sessionDeck[levelIndex] ?? sessionDeck[0] ?? KHMER_LEVELS[0];

  const [slots, setSlots] = useState<Array<PictogramCard | null>>([]);
  const [dockCards, setDockCards] = useState<PictogramCard[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'info'; text: string } | null>(null);
  const [shakeSlots, setShakeSlots] = useState(false);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [gameEndReason, setGameEndReason] = useState<'timeout' | 'completed'>('completed');

  const [pointerDrag, setPointerDrag] = useState<PointerDragState | null>(null);
  const suppressNextClickRef = useRef(false);

  const prepareLevel = useCallback(
    (deck: KhmerPuzzleLevel[], idx: number, config: TimerConfig) => {
      const lvl = deck[idx] ?? deck[0] ?? KHMER_LEVELS[0];
      const allCards = [...lvl.cards, ...(lvl.distractors ?? [])];
      setLevelIndex(idx);
      setSlots(new Array(lvl.cards.length).fill(null));
      setDockCards(shuffleCards(allCards));
      setShowHint(false);
      setFeedback(null);
      setShakeSlots(false);
      setHoveredSlot(null);
      setTimeLeft(config.mode === 'custom' ? config.seconds : 0);
      setGameState('PLAYING');
    },
    []
  );

  const startShuffledPictogramSession = useCallback(
    (config: TimerConfig, preferredStartLevelId?: number) => {
      const freshDeck = buildSmartDeck(KHMER_LEVELS, 'pictogram', {
        extraCompletedIds: mergedCompletedIds,
        avoidFirstId: preferredStartLevelId !== undefined ? null : (sessionDeck[0]?.id ?? null),
      });
      if (preferredStartLevelId !== undefined) {
        const pickedIdx = freshDeck.findIndex((lvl) => lvl.id === preferredStartLevelId);
        if (pickedIdx > 0) {
          const [picked] = freshDeck.splice(pickedIdx, 1);
          freshDeck.unshift(picked);
        }
      }
      setSessionDeck(freshDeck);
      prepareLevel(freshDeck, 0, config);
    },
    [mergedCompletedIds, prepareLevel, sessionDeck]
  );

  // Countdown tick during PLAYING in Pictogram mode
  useEffect(() => {
    if (
      gameMode !== 'pictogram' ||
      gameState !== 'PLAYING' ||
      timerConfig.mode !== 'custom' ||
      timerModalOpen
    ) {
      return;
    }

    if (timeLeft <= 0) {
      soundEngine.playTimeout();
      setGameEndReason('timeout');
      setGameState('GAME_OVER');
      return;
    }

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [gameMode, gameState, timerConfig.mode, timeLeft, timerModalOpen]);

  const placeCardInSlot = useCallback(
    (
      card: PictogramCard,
      targetSlotIndex: number,
      source: { type: 'dock' } | { type: 'slot'; index: number }
    ) => {
      if (gameState !== 'PLAYING') return;
      setFeedback(null);

      setSlots((prevSlots) => {
        const nextSlots = [...prevSlots];
        const displacedCard = nextSlots[targetSlotIndex];

        if (source.type === 'slot') {
          if (source.index === targetSlotIndex) return prevSlots;
          nextSlots[targetSlotIndex] = card;
          nextSlots[source.index] = displacedCard;
          return nextSlots;
        }

        nextSlots[targetSlotIndex] = card;
        setDockCards((prevDock) => {
          const filtered = prevDock.filter((c) => c.id !== card.id);
          return displacedCard ? [...filtered, displacedCard] : filtered;
        });
        return nextSlots;
      });

      soundEngine.playPlace();
    },
    [gameState]
  );

  const handleDockCardTap = (card: PictogramCard) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (gameState !== 'PLAYING') return;
    const firstEmpty = slots.findIndex((s) => s === null);
    if (firstEmpty === -1) {
      setFeedback({
        type: 'info',
        text: t.slotsFullMsg,
      });
      return;
    }
    placeCardInSlot(card, firstEmpty, { type: 'dock' });
  };

  const handleSlotTap = (slotIdx: number) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (gameState !== 'PLAYING') return;
    const existing = slots[slotIdx];
    if (!existing) return;

    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
    setDockCards((prev) => [...prev, existing]);
    setFeedback(null);
    soundEngine.playRemove();
  };

  // Pointer-based drag for seamless touch + mouse drag-and-drop
  useEffect(() => {
    if (!pointerDrag) return;

    const handlePointerMove = (e: PointerEvent) => {
      const dx = e.clientX - pointerDrag.startX;
      const dy = e.clientY - pointerDrag.startY;
      const movedEnough = pointerDrag.active || Math.hypot(dx, dy) > 8;

      if (movedEnough) {
        const elem = document.elementFromPoint(e.clientX, e.clientY);
        const slotEl = elem?.closest('[data-slot-index]') as HTMLElement | null;
        const slotIdxAttr = slotEl?.getAttribute('data-slot-index');
        setHoveredSlot(slotIdxAttr !== null && slotIdxAttr !== undefined ? Number(slotIdxAttr) : null);
      }

      setPointerDrag((prev) =>
        prev
          ? {
              ...prev,
              currentX: e.clientX,
              currentY: e.clientY,
              active: movedEnough,
            }
          : null
      );
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pointerDrag.active) {
        suppressNextClickRef.current = true;
        const elem = document.elementFromPoint(e.clientX, e.clientY);
        const slotEl = elem?.closest('[data-slot-index]') as HTMLElement | null;
        const slotIdxAttr = slotEl?.getAttribute('data-slot-index');
        if (slotIdxAttr !== null && slotIdxAttr !== undefined) {
          placeCardInSlot(pointerDrag.card, Number(slotIdxAttr), pointerDrag.source);
        }
      }
      setHoveredSlot(null);
      setPointerDrag(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [pointerDrag, placeCardInSlot]);

  const startPointerDrag = (
    e: React.PointerEvent,
    card: PictogramCard,
    source: { type: 'dock' } | { type: 'slot'; index: number }
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    setPointerDrag({
      card,
      source,
      startX: e.clientX,
      startY: e.clientY,
      currentX: e.clientX,
      currentY: e.clientY,
      active: false,
    });
  };

  // HTML5 Drag & Drop handlers (desktop supplementary)
  const handleHtmlDragStart = (
    e: React.DragEvent,
    card: PictogramCard,
    source: { type: 'dock' } | { type: 'slot'; index: number }
  ) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ card, source }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleHtmlDropOnSlot = (e: React.DragEvent, targetSlotIndex: number) => {
    e.preventDefault();
    setHoveredSlot(null);
    const raw = e.dataTransfer.getData('application/json');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as {
        card: PictogramCard;
        source: { type: 'dock' } | { type: 'slot'; index: number };
      };
      placeCardInSlot(parsed.card, targetSlotIndex, parsed.source);
    } catch {
      // Ignore invalid drag payload
    }
  };

  const handleResetSlots = () => {
    const allCards = [...currentLevel.cards, ...(currentLevel.distractors ?? [])];
    setSlots(new Array(currentLevel.cards.length).fill(null));
    setDockCards(shuffleCards(allCards));
    setFeedback(null);
    soundEngine.playReset();
  };

  const syncProgressToServer = async (newScore: number, completedLevelId: number | null) => {
    try {
      const res = await fetch('/api/score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ score: newScore, completedLevelId }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user?: AuthUser };
        if (data.user) {
          onUserUpdate(data.user);
        }
      }
    } catch {
      // Non-blocking progress sync
    }
  };

  const handleQuizAddScore = (earnedPoints: number) => {
    setScore((prev) => {
      const nextScore = prev + earnedPoints;
      void syncProgressToServer(nextScore, null);
      return nextScore;
    });
  };

  const handleCheckAnswer = () => {
    if (slots.some((s) => s === null)) {
      soundEngine.playError();
      setShakeSlots(true);
      window.setTimeout(() => setShakeSlots(false), 380);
      setFeedback({
        type: 'error',
        text: t.fillAllSlotsErr,
      });
      return;
    }

    const assembled = slots.map((c) => c?.khmerWord ?? '').join('');
    if (assembled === currentLevel.phrase) {
      soundEngine.playSuccess();
      triggerConfetti();
      const updatedCompleted = markCompletedId('pictogram', currentLevel.id);
      setCompletedLocalIds(updatedCompleted);
      const timeBonus = timerConfig.mode === 'custom' ? Math.min(50, Math.floor(timeLeft / 2)) : 0;
      const earned = currentLevel.points + timeBonus;
      const nextScore = score + earned;
      setScore(nextScore);
      void syncProgressToServer(nextScore, currentLevel.id);
      setGameState('ROUND_SUMMARY');
    } else {
      soundEngine.playError();
      setShakeSlots(true);
      window.setTimeout(() => setShakeSlots(false), 380);
      setFeedback({
        type: 'error',
        text: interpolate(t.wrongPhraseErr, { phrase: assembled }),
      });
    }
  };

  const handleNextLevel = () => {
    if (levelIndex + 1 < sessionDeck.length) {
      prepareLevel(sessionDeck, levelIndex + 1, timerConfig);
    } else {
      setGameEndReason('completed');
      setGameState('GAME_OVER');
    }
  };

  const handleApplyTimer = (newConfig: TimerConfig) => {
    setTimerConfig(newConfig);
    setTimerModalOpen(false);
    if (gameState === 'PLAYING') {
      setTimeLeft(newConfig.mode === 'custom' ? newConfig.seconds : 0);
    } else if (gameState === 'GAME_OVER' && gameEndReason === 'timeout') {
      prepareLevel(sessionDeck, levelIndex, newConfig);
    }
  };

  const assembledPreview = useMemo(() => {
    return slots.map((s) => s?.khmerWord || '___').join(' ');
  }, [slots]);

  const isTimeUrgent = timerConfig.mode === 'custom' && timeLeft <= 10 && timeLeft > 0;
  const rankInfo = useMemo(
    () => getKhmerRankInfo(Math.max(score, user.highScore), language),
    [score, user.highScore, language]
  );

  const handleCopyScore = async (modeLabel?: string) => {
    const message = buildShareScoreMessage({
      score: Math.max(score, user.highScore),
      completedLevelsCount: mergedCompletedIds.length,
      totalLevels: KHMER_LEVELS.length,
      modeLabel: modeLabel || t.appName,
      language,
    });
    const ok = await copyTextToClipboard(message);
    if (ok) {
      setCopiedScore(true);
      window.setTimeout(() => setCopiedScore(false), 2400);
    }
  };

  return (
    <div className="relative z-10 flex-1 w-full flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 pt-3 pb-3 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Emblem, Wordmark & Tagline */}
        <button
          type="button"
          onClick={() => setGameState('TITLE_MENU')}
          className="liquid-glass-pill px-3 py-2 rounded-2xl inline-flex items-center gap-3 text-left cursor-pointer hover:opacity-95 transition-opacity min-w-0"
        >
          <KhmerIQLogo size="sm" />
          <div className="min-w-0">
            <span className="block text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
              {t.appName}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-amber-700 dark:text-amber-200/90 truncate">
              {t.brandTagline}
            </span>
          </div>
        </button>

        {/* Zone 2: Clean single-line navigation controls */}
        <nav className="hidden md:flex items-center gap-5 px-4 py-2 rounded-2xl liquid-glass-pill text-sm font-medium text-slate-700 dark:text-slate-200">
          <button
            type="button"
            onClick={() => setGameState('TITLE_MENU')}
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navHome}
          </button>
          <button
            type="button"
            onClick={() => setLeaderboardOpen(true)}
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-300" />
            <span>{t.navLeaderboard}</span>
          </button>
          <button
            type="button"
            onClick={() => setTimerModalOpen(true)}
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navTimer}
          </button>
          <button
            type="button"
            onClick={toggleSound}
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{soundEnabled ? t.navSoundOn : t.navSoundOff}</span>
          </button>
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Info className="w-4 h-4 text-sky-600 dark:text-sky-300" />
            <span>{t.aboutNav}</span>
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[40px] px-4 rounded-xl liquid-glass-button text-xs sm:text-sm font-medium text-slate-900 dark:text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.logout}</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 pb-8 pt-2 flex flex-col justify-center">
        {/* Liquid Glass Game Mode Switcher (3 Modes) */}
        <div className="mb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1.5 rounded-2xl liquid-glass"
            role="tablist"
            aria-label={t.modePictogram}
          >
            <button
              type="button"
              role="tab"
              aria-selected={gameMode === 'pictogram'}
              onClick={() => {
                setGameMode('pictogram');
                setSessionDeck(
                  buildSmartDeck(KHMER_LEVELS, 'pictogram', {
                    extraCompletedIds: mergedCompletedIds,
                    avoidFirstId: sessionDeck[0]?.id ?? null,
                  })
                );
              }}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                gameMode === 'pictogram'
                  ? 'bg-sky-500/20 dark:bg-white/22 text-slate-900 dark:text-white border border-sky-500/50 dark:border-white/40 shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Puzzle className="w-4 h-4 text-sky-600 dark:text-sky-300 shrink-0" />
              <span>
                {t.modePictogram} ({formatLocalNumber(KHMER_LEVELS.length, language)})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={gameMode === 'quiz'}
              onClick={() => setGameMode('quiz')}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                gameMode === 'quiz'
                  ? 'bg-emerald-500/20 dark:bg-white/22 text-slate-900 dark:text-white border border-emerald-500/50 dark:border-white/40 shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-300 shrink-0" />
              <span>
                {t.modeQuiz} ({formatLocalNumber(KHMER_QUIZ_QUESTIONS.length, language)})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={gameMode === 'spelling'}
              onClick={() => setGameMode('spelling')}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                gameMode === 'spelling'
                  ? 'bg-amber-500/20 dark:bg-white/22 text-slate-900 dark:text-white border border-amber-500/50 dark:border-white/40 shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <SpellCheck className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
              <span>
                {t.modeSpelling} ({formatLocalNumber(KHMER_SPELLING_WORDS.length, language)})
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 px-1 shrink-0">
            <div className="liquid-glass-pill rounded-xl px-3 py-1.5 flex items-center gap-2">
              <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                {t.scoreLabel}៖ {score}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 dark:text-amber-200 font-semibold">
                {rankInfo.title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLeaderboardOpen(true)}
              className="md:hidden min-h-[36px] px-3 rounded-xl liquid-glass-button text-xs font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
              <span>{t.navLeaderboardShort}</span>
            </button>
          </div>
        </div>

        {gameMode === 'quiz' ? (
          <QuizMode
            totalScore={score}
            completedLevelsCount={mergedCompletedIds.length}
            timerConfig={timerConfig}
            timerModalOpen={timerModalOpen}
            onOpenTimerModal={() => setTimerModalOpen(true)}
            onAddScore={handleQuizAddScore}
            onResetTotalScore={() => setScore(0)}
            onSwitchToPictogram={() => {
              setGameMode('pictogram');
              setGameState('TITLE_MENU');
              setSessionDeck(
                buildSmartDeck(KHMER_LEVELS, 'pictogram', {
                  extraCompletedIds: mergedCompletedIds,
                  avoidFirstId: sessionDeck[0]?.id ?? null,
                })
              );
            }}
          />
        ) : gameMode === 'spelling' ? (
          <SpellingMode
            totalScore={score}
            completedLevelsCount={mergedCompletedIds.length}
            timerConfig={timerConfig}
            timerModalOpen={timerModalOpen}
            onOpenTimerModal={() => setTimerModalOpen(true)}
            onAddScore={handleQuizAddScore}
            onSwitchToPictogram={() => {
              setGameMode('pictogram');
              setGameState('TITLE_MENU');
              setSessionDeck(
                buildSmartDeck(KHMER_LEVELS, 'pictogram', {
                  extraCompletedIds: mergedCompletedIds,
                  avoidFirstId: sessionDeck[0]?.id ?? null,
                })
              );
            }}
          />
        ) : (
        <AnimatePresence mode="wait">
          {gameState === 'TITLE_MENU' && (
            <motion.section
              key="title-menu"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
              className="liquid-glass rounded-[32px] p-6 sm:p-10 text-slate-900 dark:text-white"
            >
              <KbachCorners />

              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
                <div className="max-w-xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-sky-700 dark:text-sky-200/90 mb-3">
                    <span>{user.email}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {t.highScoreLabel} {user.highScore}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {t.completedLevelsLabel} {mergedCompletedIds.length}/{KHMER_LEVELS.length}{' '}
                      {t.levelsCountSuffix}
                    </span>
                  </div>

                  <div
                    className={`mb-3 inline-flex items-center gap-2 px-3 py-1 rounded-xl border text-xs font-semibold backdrop-blur-md shadow-sm ${rankInfo.badgeClass}`}
                  >
                    <Award className="w-4 h-4 text-amber-600 dark:text-amber-300" />
                    <span>
                      {t.rankLabel}៖ {rankInfo.title}
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-balance mb-4">
                    {t.pictogramTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed mb-6">
                    {t.pictogramDesc}
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        startShuffledPictogramSession(timerConfig);
                      }}
                      className="min-h-[48px] px-7 rounded-2xl liquid-glass-cta text-white font-semibold text-base inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{t.startFromLevel1}</span>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => setTimerModalOpen(true)}
                      className="min-h-[48px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Clock className="w-4 h-4 text-sky-600 dark:text-sky-300" />
                      <span>
                        {t.timerPrefix}{' '}
                        {timerConfig.mode === 'unlimited'
                          ? t.unlimited
                          : `${timerConfig.seconds} ${t.secondsUnit}`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopyScore(t.appName)}
                      className="min-h-[48px] px-4 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      {copiedScore ? (
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{copiedScore ? t.copiedScore : t.shareScore}</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleSound}
                      className="md:hidden min-h-[48px] px-4 rounded-2xl liquid-glass-button text-sm font-medium text-slate-900 dark:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      <span>{soundEnabled ? t.navSoundOnMobile : t.navSoundOffMobile}</span>
                    </button>
                  </div>
                </div>

                {/* 25-Level Picker Grid */}
                <div className="w-full lg:w-[410px] shrink-0">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
                    {t.chooseLevel} ({formatLocalNumber(KHMER_LEVELS.length, language)}{' '}
                    {t.levelsCountSuffix})
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {KHMER_LEVELS.map((lvl, idx) => {
                      const done = mergedCompletedIds.includes(lvl.id);
                      const lvlLabel =
                        language === 'zh'
                          ? `${t.levelWord} ${idx + 1} ${t.levelsCountSuffix}`
                          : `${t.levelWord} ${formatLocalNumber(idx + 1, language)}`;
                      return (
                        <motion.button
                          key={lvl.id}
                          type="button"
                          whileHover={{ y: -2, scale: 1.03, rotateX: 2, rotateY: -2 }}
                          whileTap={{ scale: 0.96 }}
                          style={{ transformPerspective: 900 }}
                          onClick={() => {
                            startShuffledPictogramSession(timerConfig, lvl.id);
                          }}
                          className="p-3 rounded-2xl liquid-glass-card text-left cursor-pointer group"
                        >
                          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-1">
                            <span>{lvlLabel}</span>
                            {done && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300" />
                            )}
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {lvl.category}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {gameState === 'PLAYING' && (
            <motion.section
              key={`playing-${currentLevel.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="space-y-5"
            >
              {/* Unobtrusive HUD & Floating Liquid Glass Countdown Pill */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="liquid-glass-pill rounded-2xl px-4 py-2 flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {t.levelWord} {formatLocalNumber(levelIndex + 1, language)}/
                    {formatLocalNumber(sessionDeck.length, language)} · {currentLevel.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-sky-700 dark:text-sky-200 font-semibold">
                    {t.scoreLabel} {score}
                  </span>
                </div>

                {/* Floating Liquid Glass Countdown Pill */}
                <button
                  type="button"
                  onClick={() => setTimerModalOpen(true)}
                  title={t.navTimer}
                  className={`liquid-glass-pill min-h-[42px] px-4 rounded-full inline-flex items-center gap-2 text-sm font-semibold cursor-pointer transition-transform active:scale-95 whitespace-nowrap ${
                    isTimeUrgent
                      ? 'border-amber-500/80 dark:border-amber-300/80 text-amber-800 dark:text-amber-200'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {timerConfig.mode === 'unlimited' ? (
                    <>
                      <InfinityIcon className="w-4 h-4 text-sky-600 dark:text-sky-300" />
                      <span>{t.unlimited}</span>
                    </>
                  ) : (
                    <>
                      <Clock
                        className={`w-4 h-4 ${
                          isTimeUrgent
                            ? 'text-amber-600 dark:text-amber-300'
                            : 'text-sky-600 dark:text-sky-300'
                        }`}
                      />
                      <span className="font-mono-tabular text-base">{formatTime(timeLeft)}</span>
                      {isTimeUrgent && <span className="text-xs">· {t.hurryUp}</span>}
                    </>
                  )}
                </button>
              </div>

              {/* Primary Puzzle Surface */}
              <div className="liquid-glass rounded-[32px] p-5 sm:p-8 space-y-6">
                <KbachCorners />

                <div className="text-center">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-1">
                    {t.arrangePrompt} ({formatLocalNumber(currentLevel.cards.length, language)}{' '}
                    {t.cardsCountLabel})
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {t.arrangeSubPrompt}
                  </p>
                </div>

                {/* Target Slots Zone */}
                <div
                  className={`grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-3 sm:gap-4 ${
                    shakeSlots ? 'animate-shake' : ''
                  }`}
                >
                  {slots.map((card, slotIdx) => {
                    const isOver = hoveredSlot === slotIdx;
                    return (
                      <motion.div
                        key={`slot-${slotIdx}`}
                        data-slot-index={slotIdx}
                        whileHover={card ? { y: -3, scale: 1.03, rotateX: 2, rotateY: -2 } : undefined}
                        style={{ transformPerspective: 900 }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setHoveredSlot(slotIdx);
                        }}
                        onDragLeave={() => setHoveredSlot((prev) => (prev === slotIdx ? null : prev))}
                        onDrop={(e) => handleHtmlDropOnSlot(e, slotIdx)}
                        onClick={() => handleSlotTap(slotIdx)}
                        className={`relative min-h-[116px] sm:w-[138px] sm:h-[138px] rounded-[24px] flex flex-col items-center justify-center p-3 select-none touch-none ${
                          card
                            ? 'liquid-glass-card cursor-pointer'
                            : isOver
                            ? 'liquid-glass-slot liquid-glass-slot-active'
                            : 'liquid-glass-slot'
                        }`}
                      >
                        <span className="absolute top-2.5 left-3 text-[11px] font-semibold text-slate-500 dark:text-slate-300/80">
                          {formatLocalNumber(slotIdx + 1, language)}
                        </span>

                        {card ? (
                          <div
                            draggable
                            onDragStart={(e) =>
                              handleHtmlDragStart(e, card, { type: 'slot', index: slotIdx })
                            }
                            onPointerDown={(e) =>
                              startPointerDrag(e, card, { type: 'slot', index: slotIdx })
                            }
                            className="flex flex-col items-center justify-center gap-1.5 w-full h-full"
                          >
                            {card.imageUrl ? (
                              <img
                                src={card.imageUrl}
                                alt={card.khmerWord}
                                referrerPolicy="no-referrer"
                                className="w-12 h-12 object-contain pointer-events-none"
                              />
                            ) : (
                              <span className="text-4xl sm:text-[44px] leading-none pointer-events-none">
                                {card.emoji}
                              </span>
                            )}
                            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white pointer-events-none">
                              {card.khmerWord}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {t.dropHere}
                          </span>
                        )}
                      </motion.div>
                    );
                  })}
                </div>

                {/* Live Assembled Phrase Preview */}
                <div className="text-center py-2 border-y border-slate-900/12 dark:border-white/15">
                  <p className="text-xs text-slate-600 dark:text-slate-300 mb-1">
                    {t.assembledPreviewLabel}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-sky-700 dark:text-sky-200 tracking-wide">
                    {assembledPreview}
                  </p>
                </div>

                {/* Feedback or Hint */}
                <AnimatePresence mode="wait">
                  {feedback && (
                    <motion.div
                      key="game-feedback"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`rounded-2xl px-4 py-3 text-sm text-center ${
                        feedback.type === 'error'
                          ? 'bg-rose-500/15 dark:bg-rose-500/20 border border-rose-500/45 dark:border-rose-400/45 text-rose-800 dark:text-rose-100'
                          : 'bg-sky-500/15 dark:bg-sky-500/20 border border-sky-500/45 dark:border-sky-400/45 text-sky-900 dark:text-sky-100'
                      }`}
                    >
                      {feedback.text}
                    </motion.div>
                  )}
                  {showHint && !feedback && (
                    <motion.div
                      key="game-hint"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="rounded-2xl px-4 py-3 text-sm text-center bg-amber-500/15 dark:bg-amber-500/18 border border-amber-500/40 dark:border-amber-300/40 text-amber-900 dark:text-amber-100"
                    >
                      {t.hintPrefix} {currentLevel.hint}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Game Action Buttons */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetSlots}
                    className="min-h-[46px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.clearBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setShowHint((prev) => !prev);
                    }}
                    className="min-h-[46px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-amber-800 dark:text-amber-100 inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-300" />
                    <span>{showHint ? t.hideHintBtn : t.hintBtn}</span>
                  </button>

                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleCheckAnswer}
                    className="min-h-[46px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.checkBtn}</span>
                  </motion.button>
                </div>
              </div>

              {/* Bottom Liquid Glass Dock */}
              <div className="liquid-glass rounded-[28px] p-4 sm:p-6">
                <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 text-center mb-3.5">
                  {t.dockTitle}
                </p>
                {dockCards.length === 0 ? (
                  <p className="text-center text-sm text-slate-700 dark:text-slate-300 py-4">
                    {t.allCardsPlaced}
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                    {dockCards.map((card) => (
                      <motion.button
                        key={card.id}
                        type="button"
                        layout
                        whileHover={{ y: -4, scale: 1.04, rotateX: 3, rotateY: -3 }}
                        whileTap={{ scale: 0.94 }}
                        style={{ transformPerspective: 900 }}
                        draggable
                        onDragStart={(e) =>
                          handleHtmlDragStart(
                            e as unknown as React.DragEvent,
                            card,
                            { type: 'dock' }
                          )
                        }
                        onPointerDown={(e) => startPointerDrag(e, card, { type: 'dock' })}
                        onClick={() => handleDockCardTap(card)}
                        className="min-w-[104px] sm:min-w-[122px] min-h-[104px] sm:min-h-[116px] px-4 py-3 rounded-[22px] liquid-glass-card flex flex-col items-center justify-center gap-1.5 cursor-grab active:cursor-grabbing select-none touch-none"
                      >
                        {card.imageUrl ? (
                          <img
                            src={card.imageUrl}
                            alt={card.khmerWord}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 object-contain pointer-events-none"
                          />
                        ) : (
                          <span className="text-4xl leading-none pointer-events-none">
                            {card.emoji}
                          </span>
                        )}
                        <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white pointer-events-none">
                          {card.khmerWord}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </motion.section>
          )}

          {gameState === 'ROUND_SUMMARY' && (
            <motion.section
              key="round-summary"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="max-w-xl mx-auto w-full liquid-glass rounded-[32px] p-7 sm:p-9 text-center text-slate-900 dark:text-white space-y-5"
            >
              <KbachCorners />

              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/50 dark:border-emerald-300/50 flex items-center justify-center">
                <Trophy className="w-8 h-8 text-emerald-600 dark:text-emerald-300" />
              </div>

              <div>
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-200 mb-1">
                  {t.roundCongrats}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  «{currentLevel.phrase}»
                </h2>
              </div>

              <div className="flex items-center justify-center gap-3 py-2">
                {currentLevel.cards.map((c) => (
                  <div
                    key={c.id}
                    className="px-3 py-2 rounded-2xl bg-slate-900/5 dark:bg-white/10 border border-slate-900/12 dark:border-white/20 flex flex-col items-center gap-1"
                  >
                    <span className="text-2xl">{c.emoji}</span>
                    <span className="text-xs font-semibold">{c.khmerWord}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-slate-900/6 dark:bg-slate-950/35 border border-slate-900/12 dark:border-white/15 p-4 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                {currentLevel.meaning}
              </div>

              <div className="space-y-1">
                <p className="text-sm text-sky-700 dark:text-sky-200 font-mono-tabular font-semibold">
                  {t.currentTotalScore} {score}
                </p>
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-200">
                  {t.rankLabel}៖ {rankInfo.title}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => void handleCopyScore(t.appName)}
                  className="min-h-[46px] px-4 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copiedScore ? (
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copiedScore ? t.copiedShort : t.shareScore}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGameState('TITLE_MENU')}
                  className="min-h-[46px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white cursor-pointer whitespace-nowrap"
                >
                  {t.backToHome}
                </button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleNextLevel}
                  className="min-h-[46px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {levelIndex + 1 < sessionDeck.length ? t.nextLevel : t.finishGame}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.section>
          )}

          {gameState === 'GAME_OVER' && (
            <motion.section
              key="game-over"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="max-w-lg mx-auto w-full liquid-glass rounded-[32px] p-7 sm:p-9 text-center text-slate-900 dark:text-white space-y-5"
            >
              <KbachCorners />

              {gameEndReason === 'timeout' ? (
                <>
                  <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 border border-amber-500/50 dark:border-amber-300/50 flex items-center justify-center">
                    <AlertTriangle className="w-8 h-8 text-amber-600 dark:text-amber-300" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-amber-700 dark:text-amber-200">
                    {t.timeoutTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                    {t.timeoutDesc}
                  </p>
                  <p className="text-sm font-mono-tabular text-sky-700 dark:text-sky-200 font-semibold">
                    {t.currentTotalScore} {score}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setTimerModalOpen(true)}
                      className="min-h-[46px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Clock className="w-4 h-4 text-sky-600 dark:text-sky-300" />
                      <span>{t.setNewTimer}</span>
                    </button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => prepareLevel(sessionDeck, levelIndex, timerConfig)}
                      className="min-h-[46px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{t.retryLevel}</span>
                    </motion.button>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 mx-auto rounded-full bg-sky-500/20 border border-sky-500/50 dark:border-sky-300/50 flex items-center justify-center">
                    <Trophy className="w-8 h-8 text-sky-600 dark:text-sky-300" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    {t.allCompletedTitle}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                    {interpolate(t.allCompletedDesc, {
                      count: formatLocalNumber(KHMER_LEVELS.length, language),
                    })}
                  </p>
                  <div className="space-y-1.5">
                    <p className="text-lg font-mono-tabular font-bold text-emerald-700 dark:text-emerald-300">
                      {t.currentTotalScore} {score}
                    </p>
                    <p className="text-sm font-semibold text-amber-700 dark:text-amber-200">
                      {t.rankLabel}៖ {rankInfo.title}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyScore(t.appName)}
                      className="min-h-[46px] px-4 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      {copiedScore ? (
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{copiedScore ? t.copiedScore : t.shareScore}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameState('TITLE_MENU')}
                      className="min-h-[46px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white cursor-pointer whitespace-nowrap"
                    >
                      {t.homeBtn}
                    </button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setScore(0);
                        startShuffledPictogramSession(timerConfig);
                      }}
                      className="min-h-[46px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>{t.playAgain}</span>
                    </motion.button>
                  </div>
                </>
              )}
            </motion.section>
          )}
        </AnimatePresence>
        )}
      </main>

      {/* Floating Pointer Drag Ghost Preview (for touch & mouse pointer dragging) */}
      {pointerDrag && pointerDrag.active && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{ left: pointerDrag.currentX, top: pointerDrag.currentY }}
        >
          <div className="w-28 h-28 rounded-[22px] liquid-glass-card flex flex-col items-center justify-center gap-1 scale-105 shadow-2xl">
            <span className="text-4xl leading-none">{pointerDrag.card.emoji}</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {pointerDrag.card.khmerWord}
            </span>
          </div>
        </div>
      )}

      {/* Custom Player-Controlled Timer Modal */}
      <AnimatePresence>
        {timerModalOpen && (
          <TimerModal
            currentConfig={timerConfig}
            onApply={handleApplyTimer}
            onClose={() => setTimerModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Top 10 Leaderboard Modal */}
      <AnimatePresence>
        {leaderboardOpen && (
          <LeaderboardModal
            authToken={authToken}
            currentScore={score}
            completedLevelsCount={mergedCompletedIds.length}
            onClose={() => setLeaderboardOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
