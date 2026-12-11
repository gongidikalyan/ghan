/**
 * Google Play Games Services v2 Bridge Connector for Android.
 * Connects the React UI to native PlayGamesSdk methods exposed on window.Android in MainActivity.java.
 * Safe no-op on web browsers so web previews never throw errors.
 */

import { ChallengeModeId } from '../types/game';

interface AndroidPlayGamesBridge {
  isPlayGamesAvailable?: () => boolean;
  signInPlayGames?: () => void;
  submitLeaderboardScore?: (boardType: string, score: number) => void;
  showLeaderboard?: (boardType: string) => void;
  unlockPlayGamesAchievement?: (achievementKey: string) => void;
  showPlayGamesAchievements?: () => void;
}

function getBridge(): AndroidPlayGamesBridge | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as { Android?: AndroidPlayGamesBridge };
  return win.Android || null;
}

export const playGames = {
  /**
   * Returns true when running inside the Android APK AND Play Games IDs are configured in games-ids.xml.
   */
  isConfigured(): boolean {
    const bridge = getBridge();
    if (!bridge || typeof bridge.isPlayGamesAvailable !== 'function') {
      return false;
    }
    try {
      return Boolean(bridge.isPlayGamesAvailable());
    } catch {
      return false;
    }
  },

  /**
   * Returns true when running inside the native Android WebView wrapper.
   */
  isAndroidWrapper(): boolean {
    const bridge = getBridge();
    return Boolean(bridge && typeof bridge.showLeaderboard === 'function');
  },

  /**
   * Submits a run score to Google Play Games Leaderboards (High Scores & Daily Challenge).
   */
  submitScore(modeId: ChallengeModeId, score: number): void {
    if (score <= 0) return;
    const bridge = getBridge();
    if (!bridge || typeof bridge.submitLeaderboardScore !== 'function') return;
    try {
      // Always submit to All-Time High Scores leaderboard
      bridge.submitLeaderboardScore('all', Math.round(score));
      // Also submit to Daily Challenge leaderboard when playing Daily modes
      if (modeId !== 'all') {
        bridge.submitLeaderboardScore('daily', Math.round(score));
      }
    } catch {
      // Ignore bridge errors silently
    }
  },

  /**
   * Opens the native Google Play Games Leaderboard overlay.
   * Returns true if the native overlay was triggered, false if not yet configured or on web.
   */
  openLeaderboard(boardType: 'all' | 'daily' = 'all'): boolean {
    const bridge = getBridge();
    if (!bridge || typeof bridge.showLeaderboard !== 'function' || !this.isConfigured()) {
      return false;
    }
    try {
      bridge.showLeaderboard(boardType);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Unlocks a Google Play Games Achievement matching one of our achievement keys.
   */
  unlockAchievement(achievementKey: string): void {
    const bridge = getBridge();
    if (!bridge || typeof bridge.unlockPlayGamesAchievement !== 'function') return;
    try {
      bridge.unlockPlayGamesAchievement(achievementKey);
    } catch {
      // Ignore bridge errors silently
    }
  },

  /**
   * Opens the native Google Play Games Achievements overlay.
   */
  openAchievements(): boolean {
    const bridge = getBridge();
    if (
      !bridge ||
      typeof bridge.showPlayGamesAchievements !== 'function' ||
      !this.isConfigured()
    ) {
      return false;
    }
    try {
      bridge.showPlayGamesAchievements();
      return true;
    } catch {
      return false;
    }
  },
};
