import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AppLanguage, BackgroundScene, ThemeMode } from '../types.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { Translations } from '../i18n/translations.ts';
import { soundEngine } from '../utils/sound.ts';

export type IntroPhase = 'idle' | 'playing' | 'done';

interface AppSettingsContextValue {
  themeMode: ThemeMode;
  resolvedTheme: 'dark' | 'light';
  setThemeMode: (mode: ThemeMode) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: Translations;
  backgroundScene: BackgroundScene;
  setBackgroundScene: (scene: BackgroundScene) => void;
  confettiTrigger: number;
  triggerConfetti: () => void;
  aboutOpen: boolean;
  setAboutOpen: (open: boolean) => void;
  creatorOpen: boolean;
  setCreatorOpen: (open: boolean) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  introPhase: IntroPhase;
  introAudioProgress: number;
  startIntro: () => void;
  replayIntro: () => void;
  finishIntro: () => void;
}

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

const THEME_STORAGE_KEY = 'khmer_game_theme_mode';
const LANG_STORAGE_KEY = 'khmer_game_language';
const BG_STORAGE_KEY = 'khmer_game_bg_scene';

function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'auto';
  const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
  return raw === 'auto' || raw === 'dark' || raw === 'light' ? raw : 'auto';
}

function readStoredLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'km';
  const raw = window.localStorage.getItem(LANG_STORAGE_KEY);
  return raw === 'km' || raw === 'en' || raw === 'zh' ? raw : 'km';
}

function readStoredBackground(): BackgroundScene {
  if (typeof window === 'undefined') return 'angkor';
  const raw = window.localStorage.getItem(BG_STORAGE_KEY);
  return raw === 'angkor' || raw === 'bayon' || raw === 'countryside' ? raw : 'angkor';
}

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(readStoredTheme);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [language, setLanguageState] = useState<AppLanguage>(readStoredLanguage);
  const [backgroundScene, setBackgroundSceneState] = useState<BackgroundScene>(readStoredBackground);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [introPhase, setIntroPhase] = useState<IntroPhase>('idle');
  const [introAudioProgress, setIntroAudioProgress] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: 'dark' | 'light' =
    themeMode === 'auto' ? (systemPrefersDark ? 'dark' : 'light') : themeMode;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = language;
    document.title = `${TRANSLATIONS[language].appName} | MadeBy: TryPiseth.LLC`;
  }, [language]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const setBackgroundScene = useCallback((scene: BackgroundScene) => {
    setBackgroundSceneState(scene);
    try {
      window.localStorage.setItem(BG_STORAGE_KEY, scene);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const triggerConfetti = useCallback(() => {
    setConfettiTrigger((prev) => prev + 1);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      return next;
    });
  }, []);

  const finishIntro = useCallback(() => {
    soundEngine.stopPS1Startup();
    setIntroAudioProgress(1);
    setIntroPhase('done');
  }, []);

  const startIntro = useCallback(() => {
    setIntroAudioProgress(0);
    setIntroPhase('playing');
    soundEngine.playPS1AudioFile(
      '/assets/aistudio/psx_14eb39d0.mp3',
      () => {
        setIntroPhase('done');
      },
      (progress) => {
        setIntroAudioProgress(progress);
      }
    );
  }, []);

  const replayIntro = useCallback(() => {
    setIntroAudioProgress(0);
    setIntroPhase('playing');
    soundEngine.playPS1AudioFile(
      '/assets/aistudio/psx_14eb39d0.mp3',
      () => {
        setIntroPhase('done');
      },
      (progress) => {
        setIntroAudioProgress(progress);
      }
    );
  }, []);

  const value = useMemo<AppSettingsContextValue>(
    () => ({
      themeMode,
      resolvedTheme,
      setThemeMode,
      language,
      setLanguage,
      t: TRANSLATIONS[language],
      backgroundScene,
      setBackgroundScene,
      confettiTrigger,
      triggerConfetti,
      aboutOpen,
      setAboutOpen,
      creatorOpen,
      setCreatorOpen,
      soundEnabled,
      toggleSound,
      introPhase,
      introAudioProgress,
      startIntro,
      replayIntro,
      finishIntro,
    }),
    [
      themeMode,
      resolvedTheme,
      setThemeMode,
      language,
      setLanguage,
      backgroundScene,
      setBackgroundScene,
      confettiTrigger,
      triggerConfetti,
      aboutOpen,
      creatorOpen,
      soundEnabled,
      toggleSound,
      introPhase,
      introAudioProgress,
      startIntro,
      replayIntro,
      finishIntro,
    ]
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings(): AppSettingsContextValue {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) {
    throw new Error('useAppSettings must be used within AppSettingsProvider');
  }
  return ctx;
}
