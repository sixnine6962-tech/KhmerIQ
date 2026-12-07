import { useEffect, useMemo, useState } from 'react';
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
  Infinity as InfinityIcon,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import { KHMER_LEVELS } from '../data/levels.ts';
import { KHMER_QUIZ_QUESTIONS } from '../data/quizQuestions.ts';
import type { KhmerQuizQuestion, QuizCategory } from '../data/quizQuestions.ts';
import { interpolate } from '../i18n/translations.ts';
import type { TimerConfig } from '../types.ts';
import {
  buildShareScoreMessage,
  copyTextToClipboard,
  getKhmerRankInfo,
} from '../utils/achievements.ts';
import {
  buildSmartDeck,
  markCompletedId,
  shuffleQuizQuestionOptions,
} from '../utils/shuffleEngine.ts';
import { soundEngine } from '../utils/sound.ts';
import KbachCorners from './KbachCorners.tsx';

interface QuizModeProps {
  totalScore: number;
  completedLevelsCount?: number;
  timerConfig: TimerConfig;
  timerModalOpen: boolean;
  onOpenTimerModal: () => void;
  onAddScore: (points: number) => void;
  onResetTotalScore: () => void;
  onSwitchToPictogram: () => void;
}

type QuizViewState = 'MENU' | 'PLAYING' | 'FINISHED' | 'TIMEOUT';
type CategoryFilter = 'ទាំងអស់' | QuizCategory;

const OPTION_LETTERS: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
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

export default function QuizMode({
  totalScore,
  completedLevelsCount = 0,
  timerConfig,
  timerModalOpen,
  onOpenTimerModal,
  onAddScore,
  onResetTotalScore,
  onSwitchToPictogram,
}: QuizModeProps) {
  const { t, language, triggerConfetti } = useAppSettings();

  const [viewState, setViewState] = useState<QuizViewState>('MENU');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('ទាំងអស់');
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timerConfig.mode === 'custom' ? timerConfig.seconds : 0);
  const [copiedScore, setCopiedScore] = useState(false);

  const [sessionQuestions, setSessionQuestions] = useState<KhmerQuizQuestion[]>(() =>
    buildSmartDeck(KHMER_QUIZ_QUESTIONS, 'quiz').map(shuffleQuizQuestionOptions)
  );

  const rankInfo = useMemo(() => getKhmerRankInfo(totalScore, language), [totalScore, language]);

  const handleCopyScore = async () => {
    const message = buildShareScoreMessage({
      score: totalScore,
      completedLevelsCount,
      totalLevels: KHMER_LEVELS.length,
      modeLabel: `${t.modeQuiz} (${selectedCategory === 'ទាំងអស់' ? t.allTopics : selectedCategory})`,
      language,
    });
    const ok = await copyTextToClipboard(message);
    if (ok) {
      setCopiedScore(true);
      window.setTimeout(() => setCopiedScore(false), 2600);
    }
  };

  const categoryCount = useMemo(() => {
    if (selectedCategory === 'ទាំងអស់') return KHMER_QUIZ_QUESTIONS.length;
    return KHMER_QUIZ_QUESTIONS.filter((q) => q.category === selectedCategory).length;
  }, [selectedCategory]);

  const currentQuestion = sessionQuestions[questionIdx] ?? sessionQuestions[0];

  useEffect(() => {
    if (timerConfig.mode === 'custom') {
      setTimeLeft(timerConfig.seconds);
    } else {
      setTimeLeft(0);
    }
  }, [timerConfig]);

  useEffect(() => {
    if (
      viewState !== 'PLAYING' ||
      timerConfig.mode !== 'custom' ||
      timerModalOpen ||
      selectedOption !== null
    ) {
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
  }, [viewState, timerConfig.mode, timerModalOpen, selectedOption, timeLeft]);

  const startQuiz = (category: CategoryFilter = selectedCategory) => {
    setSelectedCategory(category);
    const pool =
      category === 'ទាំងអស់'
        ? KHMER_QUIZ_QUESTIONS
        : KHMER_QUIZ_QUESTIONS.filter((q) => q.category === category);
    const freshDeck = buildSmartDeck(pool, 'quiz', {
      avoidFirstId: sessionQuestions[0]?.id ?? null,
    }).map(shuffleQuizQuestionOptions);

    setSessionQuestions(freshDeck);
    setQuestionIdx(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setSessionPoints(0);
    setTimeLeft(timerConfig.mode === 'custom' ? timerConfig.seconds : 0);
    setViewState('PLAYING');
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || viewState !== 'PLAYING' || !currentQuestion) return;
    setSelectedOption(idx);

    if (idx === currentQuestion.correctIndex) {
      soundEngine.playSuccess();
      triggerConfetti();
      markCompletedId('quiz', currentQuestion.id);
      setCorrectCount((prev) => prev + 1);
      setSessionPoints((prev) => prev + currentQuestion.points);
      onAddScore(currentQuestion.points);
    } else {
      soundEngine.playError();
    }
  };

  const handleNextQuestion = () => {
    if (questionIdx + 1 < sessionQuestions.length) {
      setQuestionIdx((prev) => prev + 1);
      setSelectedOption(null);
      if (timerConfig.mode === 'custom' && timeLeft <= 0) {
        setTimeLeft(timerConfig.seconds);
      }
    } else {
      setViewState('FINISHED');
    }
  };

  const isTimeUrgent = timerConfig.mode === 'custom' && timeLeft <= 10 && timeLeft > 0;

  return (
    <AnimatePresence mode="wait">
      {viewState === 'MENU' && (
        <motion.section
          key="quiz-menu"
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
                <span>{t.quizKicker}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {formatLocalNumber(KHMER_QUIZ_QUESTIONS.length, language)} {t.quizMcqSuffix}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {t.scoreLabel} {totalScore}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-balance mb-4">
                {t.quizTitle}
              </h1>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed mb-6">
                {t.quizDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => startQuiz(selectedCategory)}
                  className="min-h-[48px] px-7 rounded-2xl liquid-glass-cta text-white font-semibold text-base inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {t.quizStartBtn} ({formatLocalNumber(categoryCount, language)}{' '}
                    {t.questionsWord})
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
                {t.quizChooseTopic}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {(
                  [
                    {
                      key: 'ទាំងអស់' as CategoryFilter,
                      label: t.allTopics,
                      count: KHMER_QUIZ_QUESTIONS.length,
                    },
                    {
                      key: 'ប្រវត្តិសាស្ត្រខ្មែរ' as CategoryFilter,
                      label: 'ប្រវត្តិសាស្ត្រខ្មែរ',
                      count: KHMER_QUIZ_QUESTIONS.filter(
                        (q) => q.category === 'ប្រវត្តិសាស្ត្រខ្មែរ'
                      ).length,
                    },
                    {
                      key: 'វប្បធម៌-ប្រពៃណី' as CategoryFilter,
                      label: 'វប្បធម៌-ប្រពៃណី',
                      count: KHMER_QUIZ_QUESTIONS.filter(
                        (q) => q.category === 'វប្បធម៌-ប្រពៃណី'
                      ).length,
                    },
                    {
                      key: 'អក្សរសាស្ត្រ' as CategoryFilter,
                      label: 'អក្សរសាស្ត្រ',
                      count: KHMER_QUIZ_QUESTIONS.filter((q) => q.category === 'អក្សរសាស្ត្រ')
                        .length,
                    },
                    {
                      key: 'ភូមិសាស្ត្រ-វិទ្យាសាស្ត្រ' as CategoryFilter,
                      label: 'ភូមិសាស្ត្រ-វិទ្យាសាស្ត្រ',
                      count: KHMER_QUIZ_QUESTIONS.filter(
                        (q) => q.category === 'ភូមិសាស្ត្រ-វិទ្យាសាស្ត្រ'
                      ).length,
                    },
                    {
                      key: 'ចំណេះដឹងទូទៅ' as CategoryFilter,
                      label: 'ចំណេះដឹងទូទៅ',
                      count: KHMER_QUIZ_QUESTIONS.filter((q) => q.category === 'ចំណេះដឹងទូទៅ')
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
                        {formatLocalNumber(cat.count, language)} {t.questionsWord}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {viewState === 'PLAYING' && currentQuestion && (
        <motion.section
          key={`quiz-q-${currentQuestion.id}`}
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
                {t.questionIndexLabel} {formatLocalNumber(questionIdx + 1, language)} /{' '}
                {formatLocalNumber(sessionQuestions.length, language)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.category}</span>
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

          {/* Translucent Liquid Glass Question Card */}
          <div className="liquid-glass rounded-[32px] p-5 sm:p-8 space-y-6">
            <KbachCorners />

            <div className="space-y-2">
              <p className="text-xs font-medium text-sky-700 dark:text-sky-200/90">
                {currentQuestion.category} · +{currentQuestion.points} {t.pointsPlus}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed text-balance">
                {currentQuestion.question}
              </h2>
            </div>

            {/* 4 Interactive Glass Answer Buttons (A, B, C, D) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" style={{ perspective: 900 }}>
              {currentQuestion.options.map((optionText, idx) => {
                const isAnswered = selectedOption !== null;
                const isCorrect = idx === currentQuestion.correctIndex;
                const isPicked = idx === selectedOption;

                let stateClasses = 'liquid-glass-card cursor-pointer';
                if (isAnswered) {
                  if (isCorrect) {
                    stateClasses =
                      'bg-emerald-500/22 dark:bg-emerald-500/28 border-[1.5px] border-emerald-500/85 dark:border-emerald-300/90 shadow-[0_0_24px_rgba(16,185,129,0.3)] cursor-default';
                  } else if (isPicked) {
                    stateClasses =
                      'bg-rose-500/20 dark:bg-rose-500/26 border-[1.5px] border-rose-500/85 dark:border-rose-400/85 shadow-[0_0_20px_rgba(244,63,94,0.24)] cursor-default';
                  } else {
                    stateClasses = 'liquid-glass-card opacity-55 cursor-default';
                  }
                }

                return (
                  <motion.button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    whileHover={!isAnswered ? { y: -3, scale: 1.02, rotateX: 2 } : undefined}
                    whileTap={!isAnswered ? { scale: 0.97 } : undefined}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    onClick={() => handleSelectOption(idx)}
                    className={`min-h-[62px] px-4 py-3.5 rounded-[22px] text-left flex items-center justify-between gap-3 transition-all ${stateClasses}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl font-mono-tabular text-sm font-bold flex items-center justify-center shrink-0 border ${
                          isAnswered && isCorrect
                            ? 'bg-emerald-500/25 dark:bg-emerald-400/30 border-emerald-500/70 dark:border-emerald-200/80 text-emerald-950 dark:text-white'
                            : isAnswered && isPicked
                            ? 'bg-rose-500/25 dark:bg-rose-400/30 border-rose-500/70 dark:border-rose-200/80 text-rose-950 dark:text-white'
                            : 'bg-slate-900/8 dark:bg-white/12 border-slate-900/15 dark:border-white/25 text-slate-900 dark:text-sky-100'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                        {optionText}
                      </span>
                    </div>

                    {isAnswered && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-300 shrink-0" />
                    )}
                    {isAnswered && isPicked && !isCorrect && (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-300 shrink-0" />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Explanation Panel & Next Question Action */}
            <AnimatePresence>
              {selectedOption !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  className="space-y-4 pt-2 border-t border-slate-900/12 dark:border-white/15"
                >
                  <div className="rounded-2xl bg-slate-900/6 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/20 p-4 sm:p-5 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-200">
                      <BookOpen className="w-4 h-4" />
                      <span>{t.explanationTitle}</span>
                    </div>
                    <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setViewState('MENU')}
                      className="min-h-[44px] px-4 rounded-2xl liquid-glass-button text-sm font-medium text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      {t.chooseTopicBtn}
                    </button>

                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="min-h-[46px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {questionIdx + 1 < sessionQuestions.length
                          ? t.nextQuestion
                          : t.viewResults}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>
      )}

      {viewState === 'TIMEOUT' && (
        <motion.section
          key="quiz-timeout"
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
            {t.quizTimeoutDesc}
          </p>
          <p className="text-sm font-mono-tabular text-sky-700 dark:text-sky-200">
            {interpolate(t.quizTimeoutStats, {
              correct: formatLocalNumber(correctCount, language),
              total: formatLocalNumber(sessionQuestions.length, language),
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
              onClick={() => startQuiz(selectedCategory)}
              className="min-h-[46px] px-7 rounded-2xl liquid-glass-cta text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.retryQuiz}</span>
            </button>
          </div>
        </motion.section>
      )}

      {viewState === 'FINISHED' && (
        <motion.section
          key="quiz-finished"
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
            {t.quizFinishedTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
            {interpolate(t.quizFinishedDesc, {
              correct: formatLocalNumber(correctCount, language),
              total: formatLocalNumber(sessionQuestions.length, language),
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
              onClick={() => {
                onResetTotalScore();
                startQuiz(selectedCategory);
              }}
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
