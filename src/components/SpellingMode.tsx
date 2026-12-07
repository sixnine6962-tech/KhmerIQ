import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Delete,
  Infinity as InfinityIcon,
  Play,
  RotateCcw,
  SpellCheck,
  Trophy,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import { KHMER_LEVELS } from '../data/levels.ts';
import {
  createScrambledTiles,
  KHMER_SPELLING_WORDS,
} from '../data/spellingWords.ts';
import type {
  KhmerSpellingWord,
  ScrambleTile,
  SpellingCategory,
} from '../data/spellingWords.ts';
import { interpolate } from '../i18n/translations.ts';
import type { TimerConfig } from '../types.ts';
import {
  buildShareScoreMessage,
  copyTextToClipboard,
  getKhmerRankInfo,
} from '../utils/achievements.ts';
import { buildSmartDeck, markCompletedId } from '../utils/shuffleEngine.ts';
import { soundEngine } from '../utils/sound.ts';
import KbachCorners from './KbachCorners.tsx';

interface SpellingModeProps {
  totalScore: number;
  completedLevelsCount?: number;
  timerConfig: TimerConfig;
  timerModalOpen: boolean;
  onOpenTimerModal: () => void;
  onAddScore: (points: number) => void;
  onSwitchToPictogram: () => void;
}

type SpellingViewState = 'MENU' | 'PLAYING' | 'ROUND_SUMMARY' | 'FINISHED' | 'TIMEOUT';
type CategoryFilter = 'ទាំងអស់' | SpellingCategory;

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

export default function SpellingMode({
  totalScore,
  completedLevelsCount = 0,
  timerConfig,
  timerModalOpen,
  onOpenTimerModal,
  onAddScore,
  onSwitchToPictogram,
}: SpellingModeProps) {
  const { t, language, triggerConfetti } = useAppSettings();

  const [viewState, setViewState] = useState<SpellingViewState>('MENU');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('ទាំងអស់');
  const [wordIdx, setWordIdx] = useState(0);
  const [slots, setSlots] = useState<Array<ScrambleTile | null>>([]);
  const [poolTiles, setPoolTiles] = useState<ScrambleTile[]>([]);
  const [placementOrder, setPlacementOrder] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [shakeSlots, setShakeSlots] = useState(false);
  const [solvedCount, setSolvedCount] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [lastEarnedPoints, setLastEarnedPoints] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timerConfig.mode === 'custom' ? timerConfig.seconds : 0);
  const [copiedScore, setCopiedScore] = useState(false);

  const [sessionWords, setSessionWords] = useState<KhmerSpellingWord[]>(() =>
    buildSmartDeck(KHMER_SPELLING_WORDS, 'spelling')
  );

  const categoryWordsCount = useMemo(() => {
    if (selectedCategory === 'ទាំងអស់') return KHMER_SPELLING_WORDS.length;
    return KHMER_SPELLING_WORDS.filter((w) => w.category === selectedCategory).length;
  }, [selectedCategory]);

  const currentWord = sessionWords[wordIdx] ?? sessionWords[0];
  const rankInfo = useMemo(() => getKhmerRankInfo(totalScore, language), [totalScore, language]);

  const prepareWord = useCallback(
    (wordsList: KhmerSpellingWord[], idx: number, config: TimerConfig) => {
      const target = wordsList[idx] ?? wordsList[0];
      if (!target) return;
      setWordIdx(idx);
      setSlots(new Array(target.clusters.length).fill(null));
      setPoolTiles(createScrambledTiles(target));
      setPlacementOrder([]);
      setFeedback(null);
      setShakeSlots(false);
      setTimeLeft(config.mode === 'custom' ? config.seconds : 0);
      setViewState('PLAYING');
    },
    []
  );

  useEffect(() => {
    if (timerConfig.mode === 'custom') {
      setTimeLeft(timerConfig.seconds);
    } else {
      setTimeLeft(0);
    }
  }, [timerConfig]);

  useEffect(() => {
    if (viewState !== 'PLAYING' || timerConfig.mode !== 'custom' || timerModalOpen) {
      return;
    }

    if (timeLeft <= 0) {
      soundEngine.playTimeout();
      setViewState('TIMEOUT');
      return;
    }

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [viewState, timerConfig.mode, timerModalOpen, timeLeft]);

  const startSpellingGame = (category: CategoryFilter = selectedCategory) => {
    setSelectedCategory(category);
    const pool =
      category === 'ទាំងអស់'
        ? KHMER_SPELLING_WORDS
        : KHMER_SPELLING_WORDS.filter((w) => w.category === category);
    const freshDeck = buildSmartDeck(pool, 'spelling', {
      avoidFirstId: sessionWords[0]?.id ?? null,
    });
    setSessionWords(freshDeck);
    setSolvedCount(0);
    setSessionPoints(0);
    setLastEarnedPoints(0);
    prepareWord(freshDeck, 0, timerConfig);
  };

  const handleTapPoolTile = (tile: ScrambleTile) => {
    if (viewState !== 'PLAYING') return;
    const firstEmptyIndex = slots.findIndex((s) => s === null);
    if (firstEmptyIndex === -1) return;

    setFeedback(null);
    setSlots((prev) => {
      const next = [...prev];
      next[firstEmptyIndex] = tile;
      return next;
    });
    setPoolTiles((prev) => prev.filter((item) => item.id !== tile.id));
    setPlacementOrder((prev) => [...prev, firstEmptyIndex]);
    soundEngine.playPlace();
  };

  const handleTapSlot = (slotIdx: number) => {
    if (viewState !== 'PLAYING') return;
    const tile = slots[slotIdx];
    if (!tile) return;

    setFeedback(null);
    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
    setPoolTiles((prev) => [...prev, tile]);
    setPlacementOrder((prev) => prev.filter((idx) => idx !== slotIdx));
    soundEngine.playRemove();
  };

  const handleUndo = () => {
    if (viewState !== 'PLAYING') return;
    const filledIndices = slots
      .map((item, idx) => (item !== null ? idx : -1))
      .filter((idx) => idx !== -1);

    if (filledIndices.length === 0) return;

    const lastSlotIdx =
      placementOrder.length > 0
        ? placementOrder[placementOrder.length - 1]
        : filledIndices[filledIndices.length - 1];

    const tile = slots[lastSlotIdx];
    if (!tile) return;

    setFeedback(null);
    setSlots((prev) => {
      const next = [...prev];
      next[lastSlotIdx] = null;
      return next;
    });
    setPoolTiles((prev) => [...prev, tile]);
    setPlacementOrder((prev) => prev.slice(0, -1));
    soundEngine.playRemove();
  };

  const handleClearAll = () => {
    if (viewState !== 'PLAYING' || !currentWord) return;
    const placedTiles = slots.filter((item): item is ScrambleTile => item !== null);
    if (placedTiles.length === 0) return;

    setFeedback(null);
    setSlots(new Array(currentWord.clusters.length).fill(null));
    setPoolTiles((prev) => [...prev, ...placedTiles]);
    setPlacementOrder([]);
    soundEngine.playReset();
  };

  const handleCheckSpelling = () => {
    if (viewState !== 'PLAYING' || !currentWord) return;

    if (slots.some((s) => s === null)) {
      soundEngine.playError();
      setShakeSlots(true);
      window.setTimeout(() => setShakeSlots(false), 380);
      setFeedback(t.fillAllLettersErr);
      return;
    }

    const assembled = slots.map((item) => item?.text ?? '').join('');
    if (assembled === currentWord.word) {
      soundEngine.playSuccess();
      triggerConfetti();
      markCompletedId('spelling', currentWord.id);
      const timeBonus = timerConfig.mode === 'custom' ? Math.min(20, Math.floor(timeLeft / 3)) : 0;
      const earned = currentWord.points + timeBonus;
      setSolvedCount((prev) => prev + 1);
      setSessionPoints((prev) => prev + earned);
      setLastEarnedPoints(earned);
      onAddScore(earned);
      setViewState('ROUND_SUMMARY');
    } else {
      soundEngine.playError();
      setShakeSlots(true);
      window.setTimeout(() => setShakeSlots(false), 380);
      setFeedback(interpolate(t.wrongSpellingErr, { word: assembled }));
    }
  };

  const handleNextWord = () => {
    if (wordIdx + 1 < sessionWords.length) {
      prepareWord(sessionWords, wordIdx + 1, timerConfig);
    } else {
      setViewState('FINISHED');
    }
  };

  const handleCopyScore = async () => {
    const message = buildShareScoreMessage({
      score: totalScore,
      completedLevelsCount,
      totalLevels: KHMER_LEVELS.length,
      modeLabel: `${t.modeSpelling} (${selectedCategory === 'ទាំងអស់' ? t.allTopics : selectedCategory})`,
      language,
    });
    const ok = await copyTextToClipboard(message);
    if (ok) {
      setCopiedScore(true);
      window.setTimeout(() => setCopiedScore(false), 2600);
    }
  };

  const assembledPreview = useMemo(() => {
    if (slots.every((s) => s === null)) return '...';
    return slots.map((s) => s?.text ?? '＿').join('');
  }, [slots]);

  const hasPlacedTiles = slots.some((s) => s !== null);
  const isTimeUrgent = timerConfig.mode === 'custom' && timeLeft <= 10 && timeLeft > 0;

  return (
    <AnimatePresence mode="wait">
      {viewState === 'MENU' && (
        <motion.section
          key="spelling-menu"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          className="liquid-glass rounded-[32px] p-6 sm:p-10 text-slate-900 dark:text-white"
        >
          <KbachCorners />

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-sky-700 dark:text-sky-200/90 mb-3">
                <span>{t.spellingKicker}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {formatLocalNumber(KHMER_SPELLING_WORDS.length, language)} {t.spellingWordsSuffix}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {t.scoreLabel} {totalScore}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-balance mb-4">
                {t.spellingTitle}
              </h1>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed mb-6">
                {t.spellingDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => startSpellingGame(selectedCategory)}
                  className="min-h-[48px] px-7 rounded-2xl liquid-glass-cta text-white font-semibold text-base inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {t.spellingStartBtn} ({formatLocalNumber(categoryWordsCount, language)}{' '}
                    {t.wordsWord})
                  </span>
                </motion.button>

                <button
                  type="button"
                  onClick={onOpenTimerModal}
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
              </div>
            </div>

            {/* Category Selector */}
            <div className="w-full lg:w-[380px] shrink-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
                {t.spellingChooseCategory}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {(
                  [
                    { key: 'ទាំងអស់' as CategoryFilter, label: t.allTopics, count: KHMER_SPELLING_WORDS.length },
                    {
                      key: 'វប្បធម៌-សង្គម' as CategoryFilter,
                      label: 'វប្បធម៌-សង្គម',
                      count: KHMER_SPELLING_WORDS.filter((w) => w.category === 'វប្បធម៌-សង្គម')
                        .length,
                    },
                    {
                      key: 'វិទ្យាសាស្ត្រ-បច្ចេកវិទ្យា' as CategoryFilter,
                      label: 'វិទ្យាសាស្ត្រ-បច្ចេកវិទ្យា',
                      count: KHMER_SPELLING_WORDS.filter(
                        (w) => w.category === 'វិទ្យាសាស្ត្រ-បច្ចេកវិទ្យា'
                      ).length,
                    },
                    {
                      key: 'គុណធម៌-ជីវភាព' as CategoryFilter,
                      label: 'គុណធម៌-ជីវភាព',
                      count: KHMER_SPELLING_WORDS.filter((w) => w.category === 'គុណធម៌-ជីវភាព')
                        .length,
                    },
                  ]
                ).map((cat) => {
                  const active = selectedCategory === cat.key;
                  return (
                    <motion.button
                      key={cat.key}
                      type="button"
                      whileHover={{ y: -2, scale: 1.015 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedCategory(cat.key)}
                      className={`px-4 py-3 rounded-2xl text-left flex items-center justify-between transition-all cursor-pointer border ${
                        active
                          ? 'bg-sky-500/20 dark:bg-sky-400/22 border-sky-500/70 dark:border-sky-300/75 text-slate-900 dark:text-white shadow-sm'
                          : 'liquid-glass-card text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <span className="text-sm font-semibold">{cat.label}</span>
                      <span className="text-xs text-slate-600 dark:text-slate-300 font-mono-tabular">
                        {formatLocalNumber(cat.count, language)} {t.wordsWord}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {viewState === 'PLAYING' && currentWord && (
        <motion.section
          key={`spelling-word-${currentWord.id}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="space-y-5"
        >
          {/* HUD & Floating Liquid Glass Countdown Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="liquid-glass-pill rounded-2xl px-4 py-2 flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span className="font-semibold text-slate-900 dark:text-white">
                {t.wordIndexLabel} {formatLocalNumber(wordIdx + 1, language)} /{' '}
                {formatLocalNumber(sessionWords.length, language)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentWord.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-sky-700 dark:text-sky-200 font-semibold">
                {t.scoreLabel} {totalScore}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenTimerModal}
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

          {/* Main Liquid Glass Spelling Board */}
          <div className="liquid-glass rounded-[32px] p-5 sm:p-8 space-y-6">
            <KbachCorners />

            {/* Word Clue / Definition at Top */}
            <div className="rounded-2xl bg-slate-900/6 dark:bg-slate-950/38 border border-slate-900/12 dark:border-white/18 p-4 sm:p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-sky-700 dark:text-sky-200">
                <span className="inline-flex items-center gap-1.5">
                  <SpellCheck className="w-4 h-4" />
                  <span>{t.clueTitle}</span>
                </span>
                <span className="font-mono-tabular">
                  +{currentWord.points} {t.pointsPlus}
                </span>
              </div>
              <p className="text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed">
                {currentWord.clue}
              </p>
            </div>

            {/* Target Spelling Slots */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                  {t.tapLettersPrompt}
                </p>
                <span className="text-sm font-semibold text-sky-700 dark:text-sky-200">
                  {t.currentWordLabel}{' '}
                  <span className="text-slate-900 dark:text-white">{assembledPreview}</span>
                </span>
              </div>

              <motion.div
                animate={shakeSlots ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
                transition={{ duration: 0.35 }}
                className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1"
                style={{ perspective: 900 }}
              >
                {slots.map((tile, idx) => (
                  <motion.button
                    key={idx}
                    type="button"
                    whileHover={tile ? { y: -2, scale: 1.03 } : undefined}
                    whileTap={tile ? { scale: 0.94 } : undefined}
                    onClick={() => handleTapSlot(idx)}
                    disabled={!tile}
                    aria-label={tile ? `${tile.text} (${idx + 1})` : `${idx + 1}`}
                    className={`min-h-[68px] min-w-[68px] sm:min-h-[76px] sm:min-w-[76px] px-4 rounded-[22px] flex flex-col items-center justify-center gap-1 transition-all ${
                      tile
                        ? 'liquid-glass-card border-sky-500/60 dark:border-sky-300/65 text-slate-900 dark:text-white cursor-pointer'
                        : 'liquid-glass-slot text-slate-500 dark:text-slate-400 cursor-default'
                    }`}
                  >
                    {tile ? (
                      <>
                        <span className="text-2xl sm:text-3xl font-bold leading-none text-slate-900 dark:text-white">
                          {tile.text}
                        </span>
                        <span className="text-[11px] font-mono-tabular text-sky-700 dark:text-sky-200/80">
                          {formatLocalNumber(idx + 1, language)}
                        </span>
                      </>
                    ) : (
                      <span className="text-sm font-mono-tabular text-slate-500 dark:text-slate-300/80">
                        {formatLocalNumber(idx + 1, language)}
                      </span>
                    )}
                  </motion.button>
                ))}
              </motion.div>
            </div>

            {/* Inline Feedback Message */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl bg-rose-500/14 dark:bg-rose-500/20 border border-rose-500/45 dark:border-rose-300/45 px-4 py-3 text-sm text-rose-900 dark:text-rose-100 text-center"
                >
                  {feedback}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Scrambled Khmer Tiles at Bottom */}
            <div className="pt-3 border-t border-slate-900/12 dark:border-white/15 space-y-3">
              <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 text-center">
                {t.scrambledLettersTitle}
              </p>
              <div
                className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 min-h-[76px]"
                style={{ perspective: 900 }}
              >
                {poolTiles.length > 0 ? (
                  poolTiles.map((tile) => (
                    <motion.button
                      key={tile.id}
                      type="button"
                      layout
                      whileHover={{ y: -3, scale: 1.05, rotateX: 3, rotateY: -2 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                      onClick={() => handleTapPoolTile(tile)}
                      className="min-h-[64px] min-w-[64px] sm:min-h-[72px] sm:min-w-[72px] px-5 rounded-[22px] liquid-glass-card text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center justify-center cursor-pointer shadow-sm"
                    >
                      {tile.text}
                    </motion.button>
                  ))
                ) : (
                  <p className="text-sm text-emerald-700 dark:text-emerald-200/90 py-3">
                    {t.allLettersPlaced}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons: Undo/Clear & Check */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-900/12 dark:border-white/15">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={!hasPlacedTiles}
                  className="min-h-[46px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Delete className="w-4 h-4 text-amber-600 dark:text-amber-200" />
                  <span>{t.undoBtn}</span>
                </button>

                {placementOrder.length > 1 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="min-h-[46px] px-4 rounded-2xl liquid-glass-button text-sm font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.clearBtn}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleCheckSpelling}
                className="min-h-[48px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.checkBtn}</span>
              </button>
            </div>
          </div>
        </motion.section>
      )}

      {viewState === 'ROUND_SUMMARY' && currentWord && (
        <motion.section
          key={`spelling-summary-${currentWord.id}`}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="max-w-xl mx-auto w-full liquid-glass rounded-[32px] p-7 sm:p-9 text-center text-slate-900 dark:text-white space-y-5"
        >
          <KbachCorners />

          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/18 dark:bg-emerald-400/20 border border-emerald-500/45 dark:border-emerald-300/50 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-300" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-200">
              {t.spellingCorrectKicker} · +{lastEarnedPoints} {t.pointsPlus}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-wide">
              {currentWord.word}
            </h2>
          </div>

          <div className="rounded-2xl bg-slate-900/6 dark:bg-slate-950/40 border border-slate-900/12 dark:border-white/18 p-4 sm:p-5 text-left space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-200">
              <BookOpen className="w-4 h-4" />
              <span>{t.usageExampleTitle}</span>
            </div>
            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed">
              «{currentWord.example}»
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-sky-700 dark:text-sky-200 font-mono-tabular">
              {t.currentTotalScore} {totalScore}
            </p>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-200">
              {t.rankLabel}៖ {rankInfo.title}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void handleCopyScore()}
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
              onClick={() => setViewState('MENU')}
              className="min-h-[46px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white cursor-pointer whitespace-nowrap"
            >
              {t.chooseCategoryBtn}
            </button>
            <button
              type="button"
              onClick={handleNextWord}
              className="min-h-[46px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>
                {wordIdx + 1 < sessionWords.length ? t.nextWord : t.viewResults}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.section>
      )}

      {viewState === 'TIMEOUT' && (
        <motion.section
          key="spelling-timeout"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="max-w-lg mx-auto w-full liquid-glass rounded-[32px] p-7 sm:p-9 text-center text-slate-900 dark:text-white space-y-5"
        >
          <KbachCorners />

          <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/18 dark:bg-amber-400/20 border border-amber-500/45 dark:border-amber-300/50 flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-amber-600 dark:text-amber-300" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-amber-700 dark:text-amber-200">
            {t.timeoutTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
            {t.spellingTimeoutDesc}
          </p>
          <p className="text-sm font-mono-tabular text-sky-700 dark:text-sky-200">
            {interpolate(t.spellingTimeoutStats, {
              correct: formatLocalNumber(solvedCount, language),
              total: formatLocalNumber(sessionWords.length, language),
              score: totalScore,
            })}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenTimerModal}
              className="min-h-[46px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Clock className="w-4 h-4 text-sky-600 dark:text-sky-300" />
              <span>{t.setNewTimer}</span>
            </button>
            <button
              type="button"
              onClick={() => prepareWord(sessionWords, wordIdx, timerConfig)}
              className="min-h-[46px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.retryWord}</span>
            </button>
          </div>
        </motion.section>
      )}

      {viewState === 'FINISHED' && (
        <motion.section
          key="spelling-finished"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="max-w-lg mx-auto w-full liquid-glass rounded-[32px] p-7 sm:p-9 text-center text-slate-900 dark:text-white space-y-5"
        >
          <KbachCorners />

          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/18 dark:bg-emerald-400/20 border border-emerald-500/45 dark:border-emerald-300/50 flex items-center justify-center">
            <Trophy className="w-8 h-8 text-emerald-600 dark:text-emerald-300" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t.spellingFinishedTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
            {interpolate(t.spellingFinishedDesc, {
              correct: formatLocalNumber(solvedCount, language),
              total: formatLocalNumber(sessionWords.length, language),
              earned: sessionPoints,
            })}
          </p>
          <div className="space-y-2">
            <p className="text-lg font-mono-tabular font-bold text-emerald-700 dark:text-emerald-300">
              {t.currentTotalScore} {totalScore}
            </p>
            <div
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold mx-auto backdrop-blur-md transition-colors ${rankInfo.badgeClass}`}
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>
                {t.rankLabel}៖ {rankInfo.title}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void handleCopyScore()}
              className="min-h-[46px] px-4 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {copiedScore ? (
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{copiedScore ? t.copiedScore : t.shareScoreFull}</span>
            </button>
            <button
              type="button"
              onClick={onSwitchToPictogram}
              className="min-h-[46px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-900 dark:text-white cursor-pointer whitespace-nowrap"
            >
              {t.goToPictogram}
            </button>
            <button
              type="button"
              onClick={() => startSpellingGame(selectedCategory)}
              className="min-h-[46px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.playAgain}</span>
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
