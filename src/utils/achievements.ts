import type { AppLanguage } from '../types.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';

export interface KhmerRankInfo {
  title: string;
  tier: 'starter' | 'scholar' | 'master';
  badgeClass: string;
  nextThreshold: number | null;
}

export function getKhmerRankInfo(score: number, language: AppLanguage = 'km'): KhmerRankInfo {
  const tr = TRANSLATIONS[language];
  if (score >= 160) {
    return {
      title: tr.rankMaster,
      tier: 'master',
      badgeClass:
        'border-amber-500/60 dark:border-amber-300/70 bg-amber-400/25 dark:bg-amber-400/20 text-amber-950 dark:text-amber-100',
      nextThreshold: null,
    };
  }
  if (score >= 60) {
    return {
      title: tr.rankScholar,
      tier: 'scholar',
      badgeClass:
        'border-emerald-600/55 dark:border-emerald-300/65 bg-emerald-400/25 dark:bg-emerald-400/20 text-emerald-950 dark:text-emerald-100',
      nextThreshold: 160,
    };
  }
  return {
    title: tr.rankStarter,
    tier: 'starter',
    badgeClass:
      'border-sky-600/50 dark:border-sky-300/55 bg-sky-400/22 dark:bg-sky-400/18 text-sky-950 dark:text-sky-100',
    nextThreshold: 60,
  };
}

export function buildShareScoreMessage(params: {
  score: number;
  completedLevelsCount: number;
  totalLevels: number;
  modeLabel?: string;
  language?: AppLanguage;
}): string {
  const lang = params.language ?? 'km';
  const rank = getKhmerRankInfo(params.score, lang);

  if (lang === 'en') {
    return [
      '🏆 ប្រាជ្ញាខ្មែរ • KhmerIQ',
      params.modeLabel ? `🎮 Mode: ${params.modeLabel}` : '',
      `🏅 Title: ${rank.title}`,
      `⭐ My Score: ${params.score} pts`,
      `🎯 Levels Cleared: ${params.completedLevelsCount}/${params.totalLevels}`,
      'Come play and beat my score!',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (lang === 'zh') {
    return [
      '🏆 高棉智库 • KhmerIQ',
      params.modeLabel ? `🎮 模式：${params.modeLabel}` : '',
      `🏅 称号：${rank.title}`,
      `⭐ 我的积分：${params.score} 分`,
      `🎯 已通关：${params.completedLevelsCount}/${params.totalLevels} 关`,
      '快来挑战并超越我的分数吧！',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    '🏆 ប្រាជ្ញាខ្មែរ • KhmerIQ',
    params.modeLabel ? `🎮 ប្រភេទហ្គេម៖ ${params.modeLabel}` : '',
    `🏅 គោរមងារ៖ ${rank.title}`,
    `⭐ ពិន្ទុរបស់ខ្ញុំ៖ ${params.score} ពិន្ទុ`,
    `🎯 កម្រិតឆ្លងកាត់៖ ${params.completedLevelsCount}/${params.totalLevels} កម្រិត`,
    'មកសាកល្បងលេង និងប្រកួតពិន្ទុជាមួយខ្ញុំឥឡូវនេះ!',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted iframe clipboard permissions
    }
  }

  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }

  return false;
}
