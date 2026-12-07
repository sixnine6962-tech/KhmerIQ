import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Clock, Infinity as InfinityIcon, X } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import type { TimerConfig } from '../types.ts';
import KbachCorners from './KbachCorners.tsx';

interface TimerModalProps {
  currentConfig: TimerConfig;
  onApply: (config: TimerConfig) => void;
  onClose: () => void;
}

export default function TimerModal({ currentConfig, onApply, onClose }: TimerModalProps) {
  const { t } = useAppSettings();

  const [mode, setMode] = useState<'unlimited' | 'custom'>(currentConfig.mode);
  const [unit, setUnit] = useState<'seconds' | 'minutes'>(
    currentConfig.seconds >= 60 && currentConfig.seconds % 60 === 0 ? 'minutes' : 'seconds'
  );
  const [valueInput, setValueInput] = useState<string>(
    currentConfig.mode === 'custom'
      ? String(
          currentConfig.seconds >= 60 && currentConfig.seconds % 60 === 0
            ? currentConfig.seconds / 60
            : currentConfig.seconds
        )
      : '60'
  );
  const [errorMsg, setErrorMsg] = useState('');

  const handlePreset = (seconds: number) => {
    setMode('custom');
    setErrorMsg('');
    if (seconds % 60 === 0 && seconds >= 60) {
      setUnit('minutes');
      setValueInput(String(seconds / 60));
    } else {
      setUnit('seconds');
      setValueInput(String(seconds));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'unlimited') {
      onApply({ mode: 'unlimited', seconds: 0 });
      return;
    }

    const parsed = Number(valueInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setErrorMsg(t.errTimerPositive);
      return;
    }

    const totalSeconds = unit === 'minutes' ? Math.round(parsed * 60) : Math.round(parsed);
    if (totalSeconds < 5 || totalSeconds > 3600) {
      setErrorMsg(t.errTimerRange);
      return;
    }

    onApply({ mode: 'custom', seconds: totalSeconds });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-950/55 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="timer-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="w-full max-w-md liquid-glass rounded-[28px] p-6 text-slate-900 dark:text-white"
      >
        <KbachCorners />

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-sky-600 dark:text-sky-300" />
            <h2 id="timer-modal-title" className="text-lg font-bold">
              {t.timerModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="w-10 h-10 rounded-full liquid-glass-button flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Mode selector */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMode('unlimited');
                setErrorMsg('');
              }}
              className={`min-h-[52px] px-3 rounded-2xl border text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                mode === 'unlimited'
                  ? 'bg-sky-500/20 dark:bg-sky-400/25 border-sky-500/75 dark:border-sky-300/80 text-slate-900 dark:text-white'
                  : 'bg-slate-900/5 dark:bg-white/5 border-slate-900/12 dark:border-white/20 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <InfinityIcon className="w-4 h-4" />
              <span>{t.timerModeUnlimited}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('custom');
                setErrorMsg('');
              }}
              className={`min-h-[52px] px-3 rounded-2xl border text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                mode === 'custom'
                  ? 'bg-sky-500/20 dark:bg-sky-400/25 border-sky-500/75 dark:border-sky-300/80 text-slate-900 dark:text-white'
                  : 'bg-slate-900/5 dark:bg-white/5 border-slate-900/12 dark:border-white/20 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{t.timerModeCustom}</span>
            </button>
          </div>

          {mode === 'custom' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">{t.quickPresets}</p>
                <div className="grid grid-cols-4 gap-2">
                  {[30, 60, 120, 180].map((secs) => (
                    <button
                      key={secs}
                      type="button"
                      onClick={() => handlePreset(secs)}
                      className="min-h-[42px] rounded-xl liquid-glass-button text-xs font-semibold text-slate-900 dark:text-white cursor-pointer whitespace-nowrap"
                    >
                      {secs} {t.secondsUnit}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="custom-time-input"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-2"
                >
                  {t.customInputLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="custom-time-input"
                    type="number"
                    min={1}
                    max={3600}
                    value={valueInput}
                    onChange={(e) => setValueInput(e.target.value)}
                    className="flex-1 min-h-[46px] px-4 rounded-2xl liquid-glass-input font-mono-tabular text-base font-bold text-slate-900 dark:text-white"
                  />
                  <div className="flex rounded-2xl bg-slate-900/6 dark:bg-slate-950/45 border border-slate-900/12 dark:border-white/20 p-1">
                    <button
                      type="button"
                      onClick={() => setUnit('seconds')}
                      className={`px-3 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        unit === 'seconds'
                          ? 'bg-white/85 dark:bg-white/20 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t.secondsUnit}
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnit('minutes')}
                      className={`px-3 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        unit === 'minutes'
                          ? 'bg-white/85 dark:bg-white/20 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t.minutesUnit}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="text-sm text-rose-900 dark:text-rose-200 bg-rose-500/15 dark:bg-rose-500/20 border border-rose-500/40 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 rounded-2xl liquid-glass-button text-sm font-semibold text-slate-800 dark:text-slate-200 cursor-pointer whitespace-nowrap"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-2xl liquid-glass-cta text-sm font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              {t.saveTimer}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
