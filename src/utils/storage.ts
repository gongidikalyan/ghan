import {
  ChallengeModeId,
  DifficultyLevel,
  GameSettings,
  LeaderboardEntry,
  UserStats,
} from '../types/game';

const STATS_KEY = 'one_life_user_stats_v1';
const SETTINGS_KEY = 'one_life_settings_v2';
const LEGACY_SETTINGS_KEY = 'one_life_settings_v1';

export interface AchievementDefinition {
  id: string;
  milestoneLabel: string;
  title: string;
  description: string;
  rewardCoins: number;
  iconType: 'star' | 'crown' | 'diamond' | 'trophy' | 'flame' | 'bolt' | 'calendar' | 'target';
  getProgress: (stats: UserStats) => { current: number; target: number };
}

export const ACHIEVEMENTS_CATALOG: AchievementDefinition[] = [
  {
    id: 'clear_10',
    milestoneLabel: '10',
    title: 'Quick Spark',
    description: 'Clear 10 total challenges',
    rewardCoins: 50,
    iconType: 'star',
    getProgress: (s) => ({ current: s.totalCorrect, target: 10 }),
  },
  {
    id: 'clear_25',
    milestoneLabel: '25',
    title: 'Reflex Royalty',
    description: 'Clear 25 total challenges',
    rewardCoins: 100,
    iconType: 'crown',
    getProgress: (s) => ({ current: s.totalCorrect, target: 25 }),
  },
  {
    id: 'clear_50',
    milestoneLabel: '50',
    title: 'Diamond Focus',
    description: 'Clear 50 total challenges',
    rewardCoins: 200,
    iconType: 'diamond',
    getProgress: (s) => ({ current: s.totalCorrect, target: 50 }),
  },
  {
    id: 'clear_100',
    milestoneLabel: '100',
    title: 'Tension Champion',
    description: 'Clear 100 total challenges',
    rewardCoins: 500,
    iconType: 'trophy',
    getProgress: (s) => ({ current: s.totalCorrect, target: 100 }),
  },
  {
    id: 'streak_10',
    milestoneLabel: '10x',
    title: 'On Fire',
    description: 'Reach a 10x combo streak in one run',
    rewardCoins: 75,
    iconType: 'flame',
    getProgress: (s) => ({ current: s.bestCombo, target: 10 }),
  },
  {
    id: 'streak_25',
    milestoneLabel: '25x',
    title: 'Unstoppable',
    description: 'Reach a 25x combo streak in one run',
    rewardCoins: 250,
    iconType: 'bolt',
    getProgress: (s) => ({ current: s.bestCombo, target: 25 }),
  },
  {
    id: 'runs_10',
    milestoneLabel: '10',
    title: 'Arcade Regular',
    description: 'Complete 10 game runs',
    rewardCoins: 100,
    iconType: 'target',
    getProgress: (s) => ({ current: s.gamesPlayed, target: 10 }),
  },
  {
    id: 'daily_1',
    milestoneLabel: '1d',
    title: 'Daily Challenger',
    description: 'Complete a Daily Challenge run',
    rewardCoins: 120,
    iconType: 'calendar',
    getProgress: (s) => ({ current: s.dailyStreak, target: 1 }),
  },
];

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_STATS: UserStats = {
  bestScore: 0,
  gamesPlayed: 0,
  totalScore: 0,
  bestCombo: 0,
  coins: 100,
  totalCorrect: 0,
  totalAttempts: 0,
  totalReactionMs: 0,
  modeBestScores: {},
  lastDailyCompletedDate: null,
  dailyStreak: 0,
  unlockedAchievements: [],
  challengesCompleted: {},
  playerName: 'Player',
  leaderboard: [],
};

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
  volume: 0.8,
  quickCountdown: false,
  colorMode: 'dark',
  theme: 'crimson',
  difficulty: 'easy',
};

export function loadUserStats(): UserStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATS,
      ...parsed,
      coins: typeof parsed.coins === 'number' ? parsed.coins : DEFAULT_STATS.coins,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      totalAttempts: typeof parsed.totalAttempts === 'number' ? parsed.totalAttempts : 0,
      totalReactionMs: typeof parsed.totalReactionMs === 'number' ? parsed.totalReactionMs : 0,
      modeBestScores: { ...(parsed.modeBestScores || {}) },
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      challengesCompleted: {
        ...(parsed.challengesCompleted || {}),
      },
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim().length > 0
          ? parsed.playerName.trim().slice(0, 18)
          : DEFAULT_STATS.playerName,
      leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function savePlayerName(name: string): UserStats {
  const current = loadUserStats();
  const clean = name.trim().slice(0, 18) || 'Player';
  const updated: UserStats = {
    ...current,
    playerName: clean,
  };
  saveUserStats(updated);
  return updated;
}

export function saveUserStats(stats: UserStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // LocalStorage quota or disabled
  }
}

export interface RunSummaryInput {
  finalScore: number;
  maxRunCombo: number;
  runChallengesCompleted: Record<string, number>;
  runCorrectCount: number;
  runMistakeCount: number;
  runTotalReactionMs: number;
  modeId: ChallengeModeId;
  difficulty?: DifficultyLevel;
  completedDaily?: boolean;
}

export function updateStatsAfterRun(
  input: RunSummaryInput
): {
  isNewBest: boolean;
  coinsEarned: number;
  newlyUnlockedAchievements: AchievementDefinition[];
  updatedStats: UserStats;
} {
  const current = loadUserStats();
  const {
    finalScore,
    maxRunCombo,
    runChallengesCompleted,
    runCorrectCount,
    runMistakeCount,
    runTotalReactionMs,
    modeId,
    difficulty = 'easy',
    completedDaily,
  } = input;

  const isNewBest = finalScore > current.bestScore && finalScore > 0;
  const newBest = Math.max(current.bestScore, finalScore);
  const newBestCombo = Math.max(current.bestCombo, maxRunCombo);

  const mergedChallenges: Record<string, number> = { ...current.challengesCompleted };
  for (const [key, val] of Object.entries(runChallengesCompleted)) {
    if (val > 0) {
      mergedChallenges[key] = (mergedChallenges[key] || 0) + val;
    }
  }

  const modeBestScores = { ...current.modeBestScores };
  modeBestScores[modeId] = Math.max(modeBestScores[modeId] || 0, finalScore);

  const today = getTodayDateKey();
  const dailyDoneNow = Boolean(completedDaily || (modeId === 'daily' && runCorrectCount > 0));
  const alreadyDoneToday = current.lastDailyCompletedDate === today;
  const nextDailyStreak =
    dailyDoneNow && !alreadyDoneToday ? current.dailyStreak + 1 : current.dailyStreak;
  const nextDailyDate = dailyDoneNow ? today : current.lastDailyCompletedDate;

  // Base coins from play + daily completion bonus
  let coinsEarned = Math.max(0, runCorrectCount * 5 + Math.floor(maxRunCombo * 2));
  if (dailyDoneNow && !alreadyDoneToday) {
    coinsEarned += 75;
  }

  // Record personal local leaderboard entry for any run with points
  const nextLeaderboard: LeaderboardEntry[] = [...current.leaderboard];
  if (finalScore > 0) {
    const attempts = runCorrectCount + runMistakeCount;
    const accuracyPct = attempts > 0 ? Math.round((runCorrectCount / attempts) * 100) : 0;
    const avgTimeSec =
      runCorrectCount > 0 ? (runTotalReactionMs / runCorrectCount / 1000).toFixed(2) : '0.00';

    nextLeaderboard.push({
      id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      playerName: current.playerName || 'Player',
      score: finalScore,
      modeId,
      difficulty,
      maxCombo: maxRunCombo,
      accuracyPct,
      avgTimeSec,
      dateKey: today,
      createdAt: Date.now(),
    });
  }

  nextLeaderboard.sort(
    (a, b) =>
      b.score - a.score ||
      b.accuracyPct - a.accuracyPct ||
      b.maxCombo - a.maxCombo ||
      b.createdAt - a.createdAt
  );
  const trimmedLeaderboard = nextLeaderboard.slice(0, 30);

  const provisionalStats: UserStats = {
    bestScore: newBest,
    gamesPlayed: current.gamesPlayed + 1,
    totalScore: current.totalScore + finalScore,
    bestCombo: newBestCombo,
    coins: current.coins + coinsEarned,
    totalCorrect: current.totalCorrect + runCorrectCount,
    totalAttempts: current.totalAttempts + runCorrectCount + runMistakeCount,
    totalReactionMs: current.totalReactionMs + runTotalReactionMs,
    modeBestScores,
    lastDailyCompletedDate: nextDailyDate,
    dailyStreak: nextDailyStreak,
    unlockedAchievements: [...current.unlockedAchievements],
    challengesCompleted: mergedChallenges,
    playerName: current.playerName || 'Player',
    leaderboard: trimmedLeaderboard,
  };

  // Evaluate achievements
  const newlyUnlockedAchievements: AchievementDefinition[] = [];
  for (const ach of ACHIEVEMENTS_CATALOG) {
    if (!provisionalStats.unlockedAchievements.includes(ach.id)) {
      const { current: progressVal, target } = ach.getProgress(provisionalStats);
      if (progressVal >= target) {
        provisionalStats.unlockedAchievements.push(ach.id);
        provisionalStats.coins += ach.rewardCoins;
        coinsEarned += ach.rewardCoins;
        newlyUnlockedAchievements.push(ach);
      }
    }
  }

  saveUserStats(provisionalStats);
  return {
    isNewBest,
    coinsEarned,
    newlyUnlockedAchievements,
    updatedStats: provisionalStats,
  };
}

export function loadGameSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const validDifficulties: DifficultyLevel[] = ['easy', 'medium', 'hard', 'extreme'];
      const difficulty: DifficultyLevel = validDifficulties.includes(parsed.difficulty)
        ? parsed.difficulty
        : 'easy';
      const colorMode = parsed.colorMode === 'light' ? 'light' : 'dark';
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        difficulty,
        colorMode,
      };
    }

    // Migrate legacy audio/haptics settings while adopting new Neon Dark default
    const legacyRaw = localStorage.getItem(LEGACY_SETTINGS_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      const migrated: GameSettings = {
        ...DEFAULT_SETTINGS,
        soundEnabled: legacy.soundEnabled ?? true,
        hapticsEnabled: legacy.hapticsEnabled ?? true,
        volume: legacy.volume ?? 0.8,
        quickCountdown: legacy.quickCountdown ?? false,
        colorMode: 'dark',
        difficulty: 'easy',
      };
      saveGameSettings(migrated);
      return migrated;
    }

    return { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveGameSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem('snt_settings', JSON.stringify({ colorMode: settings.colorMode }));
  } catch {
    // LocalStorage disabled
  }
}

export function resetAllStats(): UserStats {
  const fresh = { ...DEFAULT_STATS };
  saveUserStats(fresh);
  return fresh;
}
