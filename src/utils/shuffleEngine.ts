import type { KhmerQuizQuestion } from '../data/quizQuestions.ts';

export type GameTrackMode = 'pictogram' | 'quiz' | 'spelling';

const COMPLETED_KEYS: Record<GameTrackMode, string> = {
  pictogram: 'khmeriq_completed_pictogram_v1',
  quiz: 'khmeriq_completed_quiz_v1',
  spelling: 'khmeriq_completed_spelling_v1',
};

const LAST_FIRST_KEYS: Record<GameTrackMode, string> = {
  pictogram: 'khmeriq_last_first_pictogram_v1',
  quiz: 'khmeriq_last_first_quiz_v1',
  spelling: 'khmeriq_last_first_spelling_v1',
};

/**
 * Unbiased Fisher-Yates (Knuth) random shuffle.
 */
export function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function readCompletedIds(mode: GameTrackMode, extraIds: number[] = []): number[] {
  const merged = new Set<number>();
  for (const id of extraIds) {
    if (typeof id === 'number' && Number.isInteger(id)) {
      merged.add(id);
    }
  }
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(COMPLETED_KEYS[mode]);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (typeof item === 'number' && Number.isInteger(item)) {
              merged.add(item);
            }
          }
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }
  return Array.from(merged);
}

export function markCompletedId(mode: GameTrackMode, id: number): number[] {
  const current = readCompletedIds(mode);
  if (!current.includes(id)) {
    current.push(id);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(COMPLETED_KEYS[mode], JSON.stringify(current));
      } catch {
        // Ignore storage errors
      }
    }
  }
  return current;
}

export function readLastFirstId(mode: GameTrackMode): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LAST_FIRST_KEYS[mode]);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isInteger(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLastFirstId(mode: GameTrackMode, id: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_FIRST_KEYS[mode], String(id));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Builds a fresh randomized session deck:
 * 1. Prioritizes unplayed items first, followed by previously completed items.
 * 2. Applies true Fisher-Yates shuffle within each tier.
 * 3. Ensures the first item of this session is never identical to the previous session's first item.
 */
export function buildSmartDeck<T extends { id: number }>(
  items: readonly T[],
  mode: GameTrackMode,
  options?: {
    extraCompletedIds?: number[];
    avoidFirstId?: number | null;
  }
): T[] {
  if (items.length <= 1) {
    if (items[0]) saveLastFirstId(mode, items[0].id);
    return [...items];
  }

  const completedSet = new Set(readCompletedIds(mode, options?.extraCompletedIds ?? []));
  const unplayed = items.filter((item) => !completedSet.has(item.id));
  const played = items.filter((item) => completedSet.has(item.id));

  const shuffledUnplayed = fisherYatesShuffle(unplayed);
  const shuffledPlayed = fisherYatesShuffle(played);

  const deck = [...shuffledUnplayed, ...shuffledPlayed];
  const forbiddenFirstId = options?.avoidFirstId ?? readLastFirstId(mode);

  if (forbiddenFirstId !== null && deck[0].id === forbiddenFirstId) {
    if (shuffledUnplayed.length > 1) {
      // Pick another unplayed item for index 0
      const swapIdx = 1 + Math.floor(Math.random() * (shuffledUnplayed.length - 1));
      [deck[0], deck[swapIdx]] = [deck[swapIdx], deck[0]];
    } else if (deck.length > 1) {
      const swapIdx = 1 + Math.floor(Math.random() * (deck.length - 1));
      [deck[0], deck[swapIdx]] = [deck[swapIdx], deck[0]];
    }
  }

  saveLastFirstId(mode, deck[0].id);
  return deck;
}

/**
 * Shuffles the 4 multiple-choice options (A, B, C, D) on a quiz question
 * using Fisher-Yates and updates correctIndex to match the new position.
 */
export function shuffleQuizQuestionOptions(question: KhmerQuizQuestion): KhmerQuizQuestion {
  const indexed = question.options.map((text, originalIdx) => ({
    text,
    isCorrect: originalIdx === question.correctIndex,
  }));
  const shuffled = fisherYatesShuffle(indexed);
  const newOptions: [string, string, string, string] = [
    shuffled[0].text,
    shuffled[1].text,
    shuffled[2].text,
    shuffled[3].text,
  ];
  const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect);
  return {
    ...question,
    options: newOptions,
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
  };
}
