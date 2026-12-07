import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Award, Check, Copy, Crown, Medal, RefreshCw, Trophy, X } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import { KHMER_LEVELS } from '../data/levels.ts';
import { interpolate } from '../i18n/translations.ts';
import {
  buildShareScoreMessage,
  copyTextToClipboard,
  getKhmerRankInfo,
} from '../utils/achievements.ts';
import KbachCorners from './KbachCorners.tsx';

interface LeaderboardEntry {
  rank: number;
  maskedPhone: string;
  score: number;
  completedLevelsCount: number;
  rankTitle: string;
  isCurrentUser: boolean;
}

interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
  totalPlayers: number;
  currentUser: {
    rank: number;
    maskedPhone: string;
    score: number;
    completedLevelsCount: number;
    rankTitle: string;
  };
}

interface LeaderboardModalProps {
  authToken: string;
  currentScore: number;
  completedLevelsCount: number;
  onClose: () => void;
}

const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

function formatLocalNumber(num: number, lang: string): string {
  if (lang !== 'km') return String(num);
  return String(num)
    .split('')
    .map((ch) => KHMER_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export default function LeaderboardModal({
  authToken,
  currentScore,
  completedLevelsCount,
  onClose,
}: LeaderboardModalProps) {
  const { t, language } = useAppSettings();
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const fetchLeaderboard = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setErrorMsg('');
      try {
        const res = await fetch('/api/leaderboard', {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });
        const payload = (await res.json()) as LeaderboardResponse & { error?: string };
        if (!res.ok) {
          setErrorMsg(payload.error || t.errLeaderboardLoad);
          return;
        }
        setData(payload);
      } catch {
        setErrorMsg(t.errNetwork);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [authToken, t.errLeaderboardLoad, t.errNetwork]
  );

  useEffect(() => {
    void fetchLeaderboard(false);
    const interval = window.setInterval(() => {
      void fetchLeaderboard(true);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [fetchLeaderboard]);

  const handleCopyScore = async () => {
    const scoreToShare = Math.max(currentScore, data?.currentUser.score ?? 0);
    const message = buildShareScoreMessage({
      score: scoreToShare,
      completedLevelsCount: Math.max(
        completedLevelsCount,
        data?.currentUser.completedLevelsCount ?? 0
      ),
      totalLevels: KHMER_LEVELS.length,
      language,
    });
    const ok = await copyTextToClipboard(message);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const renderRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div
          className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300/55 to-yellow-500/35 border border-amber-400/80 dark:border-amber-200/85 shadow-[0_0_20px_rgba(250,204,21,0.38)] flex items-center justify-center text-amber-800 dark:text-amber-100 font-mono-tabular font-bold shrink-0"
          aria-label="#1"
        >
          <Crown className="w-5 h-5 text-amber-700 dark:text-amber-200" />
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div
          className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-200/70 dark:from-slate-200/38 to-slate-400/35 dark:to-slate-400/24 border border-slate-400/70 dark:border-slate-100/80 shadow-[0_0_16px_rgba(226,232,240,0.35)] flex items-center justify-center text-slate-700 dark:text-slate-100 font-mono-tabular font-bold shrink-0"
          aria-label="#2"
        >
          <Medal className="w-5 h-5 text-slate-700 dark:text-slate-100" />
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div
          className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-300/55 dark:from-orange-400/40 to-amber-600/35 dark:to-amber-700/28 border border-orange-400/75 dark:border-orange-300/80 shadow-[0_0_16px_rgba(251,146,60,0.34)] flex items-center justify-center text-orange-800 dark:text-orange-100 font-mono-tabular font-bold shrink-0"
          aria-label="#3"
        >
          <Award className="w-5 h-5 text-orange-700 dark:text-orange-200" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-2xl bg-slate-900/8 dark:bg-white/8 border border-slate-900/15 dark:border-white/20 flex items-center justify-center text-slate-700 dark:text-slate-200 font-mono-tabular text-sm font-bold shrink-0">
        {rank}
      </div>
    );
  };

  const effectiveScore = Math.max(currentScore, data?.currentUser.score ?? 0);
  const myRankInfo = getKhmerRankInfo(effectiveScore, language);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 bg-slate-950/55 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col liquid-glass rounded-[32px] p-5 sm:p-7 text-slate-900 dark:text-white"
      >
        <KbachCorners />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-300 shrink-0" />
            <h2 id="leaderboard-modal-title" className="text-lg sm:text-xl font-bold truncate">
              {t.leaderboardTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void fetchLeaderboard(false)}
              aria-label={t.refreshLabel}
              className="w-10 h-10 rounded-full liquid-glass-button flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="w-10 h-10 rounded-full liquid-glass-button flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Current Player Rank & Share Card */}
        <div className="rounded-2xl bg-slate-900/6 dark:bg-slate-950/40 border border-slate-900/12 dark:border-white/20 p-4 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>{t.yourRank}</span>
              <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">
                #{data?.currentUser.rank ?? '—'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-sky-700 dark:text-sky-200">
                {effectiveScore} {t.pointsWord}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${myRankInfo.badgeClass}`}
              >
                {myRankInfo.title}
              </span>
              {myRankInfo.nextThreshold !== null && (
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  {interpolate(t.pointsNeededToRankUp, {
                    points: myRankInfo.nextThreshold - effectiveScore,
                  })}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyScore}
            className="min-h-[42px] px-4 rounded-xl liquid-glass-cta text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? t.copiedScore : t.shareScoreFull}</span>
          </button>
        </div>

        {/* Top 10 List */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
          {loading && !data ? (
            <div className="py-10 text-center text-sm text-slate-600 dark:text-slate-300">
              {t.loadingLeaderboard}
            </div>
          ) : errorMsg ? (
            <div className="rounded-2xl border border-rose-500/45 bg-rose-500/15 dark:bg-rose-500/20 px-4 py-3 text-sm text-rose-900 dark:text-rose-100 text-center">
              {errorMsg}
            </div>
          ) : !data || data.leaderboard.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-600 dark:text-slate-300">
              {t.noLeaderboardData}
            </div>
          ) : (
            data.leaderboard.map((entry) => {
              const rankStyle = getKhmerRankInfo(entry.score, language);
              return (
                <div
                  key={`${entry.rank}-${entry.maskedPhone}`}
                  className={`rounded-2xl px-3.5 py-3 flex items-center justify-between gap-3 transition-colors border ${
                    entry.isCurrentUser
                      ? 'bg-sky-500/16 dark:bg-sky-400/20 border-sky-500/65 dark:border-sky-300/80 shadow-[0_0_20px_rgba(56,189,248,0.18)]'
                      : 'bg-white/55 dark:bg-white/6 border-slate-900/10 dark:border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {renderRankBadge(entry.rank)}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                          {entry.maskedPhone}
                        </span>
                        {entry.isCurrentUser && (
                          <span className="text-xs font-semibold text-sky-700 dark:text-sky-200 whitespace-nowrap">
                            {t.youTag}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {rankStyle.title}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {formatLocalNumber(entry.completedLevelsCount, language)} {t.levelsShort}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono-tabular text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {entry.score}
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{t.pointsWord}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
}
