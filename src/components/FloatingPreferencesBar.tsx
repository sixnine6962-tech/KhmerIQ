import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Image as ImageIcon,
  Info,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext.tsx';
import type { AppLanguage, BackgroundScene, ThemeMode } from '../types.ts';
import bayonNightImg from '../assets/images/bayon_temple_night_1796619952370.jpg';
import countrysidePalmsImg from '../assets/images/khmer_countryside_palms_1796619951525.jpg';

const ANGKOR_SUNRISE_SRC = '/assets/aistudio/image_cadf4379.png';

const LANGUAGE_OPTIONS: Array<{ code: AppLanguage; flag: string; label: string }> = [
  { code: 'km', flag: '🇰🇭', label: 'ខ្មែរ' },
  { code: 'en', flag: '🇺🇸', label: 'English' },
  { code: 'zh', flag: '🇨🇳', label: '中文' },
];

export default function FloatingPreferencesBar() {
  const {
    themeMode,
    setThemeMode,
    language,
    setLanguage,
    t,
    backgroundScene,
    setBackgroundScene,
    setAboutOpen,
    soundEnabled,
    toggleSound,
    introPhase,
    replayIntro,
  } = useAppSettings();

  const [bgMenuOpen, setBgMenuOpen] = useState(false);
  const bgPopoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!bgMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (bgPopoverRef.current && !bgPopoverRef.current.contains(e.target as Node)) {
        setBgMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [bgMenuOpen]);

  const themeOptions: Array<{ mode: ThemeMode; label: string; icon: typeof Sun }> = [
    { mode: 'auto', label: t.themeAuto, icon: Monitor },
    { mode: 'dark', label: t.themeDark, icon: Moon },
    { mode: 'light', label: t.themeLight, icon: Sun },
  ];

  const bgScenes: Array<{ id: BackgroundScene; label: string; preview: string }> = [
    { id: 'angkor', label: t.bgAngkor, preview: ANGKOR_SUNRISE_SRC },
    { id: 'bayon', label: t.bgBayon, preview: bayonNightImg },
    { id: 'countryside', label: t.bgCountryside, preview: countrysidePalmsImg },
  ];

  return (
    <div className="relative z-30 w-full max-w-[1160px] mx-auto px-4 sm:px-6 pt-3 flex flex-wrap items-center justify-end gap-2">
      {/* About App Button */}
      <button
        type="button"
        onClick={() => setAboutOpen(true)}
        className="liquid-glass-pill min-h-[42px] px-3.5 rounded-2xl text-xs font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
      >
        <Info className="w-3.5 h-3.5 text-sky-600 dark:text-sky-300 shrink-0" />
        <span>{t.aboutNav}</span>
      </button>

      {/* Theme Mode Switcher: Auto / Dark / Light */}
      <div
        className="liquid-glass-pill rounded-2xl p-1 inline-flex items-center gap-0.5"
        role="group"
        aria-label={t.themeLabel}
      >
        {themeOptions.map((item) => {
          const Icon = item.icon;
          const active = themeMode === item.mode;
          return (
            <button
              key={item.mode}
              type="button"
              onClick={() => setThemeMode(item.mode)}
              aria-pressed={active}
              className={`min-h-[34px] px-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-sky-500/20 dark:bg-white/22 text-slate-900 dark:text-white border border-sky-500/45 dark:border-white/40 shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3-Language Switcher: 🇰🇭 ខ្មែរ / 🇺🇸 English / 🇨🇳 中文 */}
      <div
        className="liquid-glass-pill rounded-2xl p-1 inline-flex items-center gap-0.5"
        role="group"
        aria-label={t.languageLabel}
      >
        {LANGUAGE_OPTIONS.map((langOpt) => {
          const active = language === langOpt.code;
          return (
            <button
              key={langOpt.code}
              type="button"
              onClick={() => setLanguage(langOpt.code)}
              aria-pressed={active}
              className={`min-h-[34px] px-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-amber-400/25 dark:bg-white/22 text-slate-900 dark:text-white border border-amber-500/50 dark:border-white/40 shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span aria-hidden="true">{langOpt.flag}</span>
              <span>{langOpt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Floating Glass Background Switcher Icon Button */}
      <div className="relative" ref={bgPopoverRef}>
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setBgMenuOpen((prev) => !prev)}
          aria-expanded={bgMenuOpen}
          aria-label={t.bgButtonLabel}
          title={t.bgButtonLabel}
          className="w-[42px] h-[42px] rounded-2xl liquid-glass-pill flex items-center justify-center text-slate-900 dark:text-white cursor-pointer border border-amber-500/40 dark:border-amber-300/40 shadow-sm"
        >
          <ImageIcon className="w-4 h-4 text-amber-600 dark:text-amber-300" />
        </motion.button>

        <AnimatePresence>
          {bgMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="absolute right-0 mt-2 w-64 liquid-glass rounded-2xl p-2.5 shadow-2xl z-50"
            >
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 px-2 pb-2">
                {t.bgMenuTitle}
              </p>
              <div className="space-y-1.5">
                {bgScenes.map((scene) => {
                  const active = backgroundScene === scene.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        setBackgroundScene(scene.id);
                        setBgMenuOpen(false);
                      }}
                      className={`w-full p-1.5 rounded-xl flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer border ${
                        active
                          ? 'bg-sky-500/18 dark:bg-white/18 border-amber-500/60 dark:border-amber-300/60 text-slate-900 dark:text-white'
                          : 'border-transparent hover:bg-black/5 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={scene.preview}
                          alt={scene.label}
                          referrerPolicy="no-referrer"
                          className="w-10 h-8 rounded-lg object-cover shrink-0 border border-white/40"
                        />
                        <span className="text-xs font-semibold truncate">{scene.label}</span>
                      </div>
                      {active && (
                        <Check className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Replay TP Intro Button */}
      {introPhase === 'done' && (
        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          onClick={replayIntro}
          title={t.introReplayLabel}
          className="liquid-glass-pill min-h-[42px] px-3 rounded-2xl text-xs font-semibold text-slate-900 dark:text-amber-200 inline-flex items-center gap-1.5 cursor-pointer border border-amber-500/35 dark:border-amber-300/35 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />
          <span>{t.introReplayLabel}</span>
        </motion.button>
      )}

      {/* Always-Visible Top-Right Mute / Unmute Icon Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        onClick={toggleSound}
        aria-pressed={!soundEnabled}
        aria-label={soundEnabled ? t.soundMuteTooltip : t.soundUnmuteTooltip}
        title={soundEnabled ? t.soundMuteTooltip : t.soundUnmuteTooltip}
        className="w-[42px] h-[42px] rounded-2xl liquid-glass-pill flex items-center justify-center text-slate-900 dark:text-white cursor-pointer border border-amber-500/40 dark:border-amber-300/40 shadow-sm shrink-0"
      >
        {soundEnabled ? (
          <Volume2 className="w-4 h-4 text-amber-600 dark:text-amber-300" />
        ) : (
          <VolumeX className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        )}
      </motion.button>
    </div>
  );
}
