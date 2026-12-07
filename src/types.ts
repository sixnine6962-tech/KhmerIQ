export interface AuthUser {
  id: string;
  email: string;
  phone: string;
  highScore: number;
  completedLevels: number[];
}

export type TimerMode = 'unlimited' | 'custom';

export interface TimerConfig {
  mode: TimerMode;
  seconds: number;
}

export type GameMode = 'pictogram' | 'quiz' | 'spelling';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY' | 'GAME_OVER';

export type ThemeMode = 'auto' | 'dark' | 'light';

export type AppLanguage = 'km' | 'en' | 'zh';

export type BackgroundScene = 'angkor' | 'bayon' | 'countryside';
