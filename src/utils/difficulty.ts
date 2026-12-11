import { DifficultyLevel } from '../types/game';

/**
 * Dynamic Difficulty System for Speed n Tension
 * Fixed 15-second countdown per challenge, with speed & points scaling by difficulty level.
 */

export interface DifficultyInfo {
  tierName: string;
  speedMultiplier: number;
  speedLabel: string;
  badgeColor: string;
  isHighTension: boolean;
}

export const DIFFICULTY_META: Record<
  DifficultyLevel,
  {
    label: string;
    speedFactor: number;
    basePoints: number;
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    activeBg: string;
  }
> = {
  easy: {
    label: 'Easy',
    speedFactor: 0.9,
    basePoints: 10,
    badgeBg: 'bg-emerald-500/20',
    badgeBorder: 'border-emerald-400/70',
    badgeText: 'text-emerald-300',
    activeBg: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/35',
  },
  medium: {
    label: 'Medium',
    speedFactor: 1.05,
    basePoints: 15,
    badgeBg: 'bg-amber-500/20',
    badgeBorder: 'border-amber-400/70',
    badgeText: 'text-amber-300',
    activeBg: 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/35',
  },
  hard: {
    label: 'Hard',
    speedFactor: 1.25,
    basePoints: 20,
    badgeBg: 'bg-rose-500/20',
    badgeBorder: 'border-rose-400/70',
    badgeText: 'text-rose-300',
    activeBg: 'bg-rose-500 text-white shadow-lg shadow-rose-500/35',
  },
  extreme: {
    label: 'Extreme',
    speedFactor: 1.45,
    basePoints: 25,
    badgeBg: 'bg-purple-500/25',
    badgeBorder: 'border-purple-400/70',
    badgeText: 'text-purple-200',
    activeBg: 'bg-purple-600 text-white shadow-lg shadow-purple-600/35',
  },
};

/**
 * Calculates the dynamic speed multiplier based on challenges solved count (or score).
 */
export function getSpeedMultiplier(progressCount: number, difficulty: DifficultyLevel = 'easy'): number {
  const diffFactor = DIFFICULTY_META[difficulty]?.speedFactor ?? 1.0;
  if (progressCount <= 0) return Math.round(diffFactor * 100) / 100;

  const baseGrowth = Math.pow(progressCount, 0.5) * 0.06;
  const rawMultiplier = diffFactor + baseGrowth;
  return Math.min(1.9, Math.round(rawMultiplier * 100) / 100);
}

/**
 * Fixed 15-second countdown timer applied to every challenge.
 */
export const CHALLENGE_TIMER_MS = 15000;

export function getDynamicDuration(
  _baseDurationMs: number = CHALLENGE_TIMER_MS,
  _score: number = 0,
  _absoluteFloorMs: number = CHALLENGE_TIMER_MS
): number {
  return CHALLENGE_TIMER_MS;
}

/**
 * Calculates arcade points awarded for solving a challenge quickly with streaks.
 */
export function calculateChallengePoints(
  difficulty: DifficultyLevel,
  combo: number,
  reactionMs: number
): number {
  const base = DIFFICULTY_META[difficulty]?.basePoints ?? 10;
  const speedBonus = Math.max(0, Math.round((Math.max(0, 4000 - reactionMs) / 4000) * 5));
  const streakBonus = Math.min(20, Math.max(0, combo - 1) * 2);
  return base + speedBonus + streakBonus;
}

/**
 * Returns user-facing difficulty tier information.
 */
export function getDifficultyInfo(score: number, difficulty: DifficultyLevel = 'easy'): DifficultyInfo {
  const solvedApprox = Math.floor(score / 15);
  const multiplier = getSpeedMultiplier(solvedApprox, difficulty);
  const speedLabel = `${multiplier.toFixed(1)}x`;
  const meta = DIFFICULTY_META[difficulty];

  return {
    tierName: meta.label,
    speedMultiplier: multiplier,
    speedLabel,
    badgeColor: `${meta.badgeText} ${meta.badgeBg} ${meta.badgeBorder}`,
    isHighTension: difficulty === 'hard' || difficulty === 'extreme',
  };
}
