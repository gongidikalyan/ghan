/**
 * SPEED N TENSION: Fast-paced mobile reaction & attention arcade game.
 * 3 lives per run. Fixed 15-second timer per micro-challenge. Optional rewarded ad protection across all 3 lives.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Heart, ShieldCheck, Play, RotateCcw, Home } from 'lucide-react';
import {
  Challenge,
  ChallengeModeId,
  ChallengeType,
  DifficultyLevel,
  GameScreen,
  GameSettings,
  UserStats,
} from './types/game';
import { soundManager } from './utils/audio';
import { hapticManager } from './utils/haptics';
import {
  loadGameSettings,
  loadUserStats,
  resetAllStats,
  saveGameSettings,
  updateStatsAfterRun,
} from './utils/storage';
import { calculateChallengePoints } from './utils/difficulty';
import { generateNextChallenge } from './utils/challengeGenerator';
import { HeaderHUD } from './components/HeaderHUD';
import { BottomNavBar } from './components/BottomNavBar';
import { GreenCircleChallenge } from './components/challenges/GreenCircleChallenge';
import { ColorTapChallenge } from './components/challenges/ColorTapChallenge';
import { DontTouchChallenge } from './components/challenges/DontTouchChallenge';
import { FindOddChallenge } from './components/challenges/FindOddChallenge';
import { MemoryPositionChallenge } from './components/challenges/MemoryPositionChallenge';
import { StopTargetChallenge } from './components/challenges/StopTargetChallenge';
import { SwipeDirectionChallenge } from './components/challenges/SwipeDirectionChallenge';
import { QuickMathChallenge } from './components/challenges/QuickMathChallenge';
import { TapCountChallenge } from './components/challenges/TapCountChallenge';
import { RPSChallenge } from './components/challenges/RPSChallenge';
import { ShapeMatchChallenge } from './components/challenges/ShapeMatchChallenge';
import { OrderSequenceChallenge } from './components/challenges/OrderSequenceChallenge';
import { LaneActionChallenge } from './components/challenges/LaneActionChallenge';
import { TensionMeterChallenge } from './components/challenges/TensionMeterChallenge';
import { FloatingTargetChallenge } from './components/challenges/FloatingTargetChallenge';
import { DoorHazardChoiceChallenge } from './components/challenges/DoorHazardChoiceChallenge';
import { WireSwitchChallenge } from './components/challenges/WireSwitchChallenge';
import { CodePuzzleChallenge } from './components/challenges/CodePuzzleChallenge';
import { HoldReleaseChallenge } from './components/challenges/HoldReleaseChallenge';
import { DialRotateChallenge } from './components/challenges/DialRotateChallenge';
import { PatternGridChallenge } from './components/challenges/PatternGridChallenge';
import { SliderMatchChallenge } from './components/challenges/SliderMatchChallenge';
import { WordReflexChallenge } from './components/challenges/WordReflexChallenge';
import { DualReflexChallenge } from './components/challenges/DualReflexChallenge';
import { HomeScreen } from './components/HomeScreen';
import { SelectChallengeScreen } from './components/SelectChallengeScreen';
import { StatsScreen } from './components/StatsScreen';
import { AchievementsScreen } from './components/AchievementsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { CountdownScreen } from './components/CountdownScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { RulesModal } from './components/RulesModal';
import { ContinueChoiceModal } from './components/ContinueChoiceModal';
import { adManager } from './utils/adManager';
import {
  showPlatformAd,
  preloadPlatformAd,
  showRewardedAd,
  preloadRewardedAd,
  forceRepaint,
} from './config/admob';

const MAX_LIVES = 3;
const DAILY_TARGET = 10;

function createEmptyChallengeCounts(): Record<ChallengeType, number> {
  return {
    green_circle: 0,
    color_tap: 0,
    dont_touch: 0,
    find_odd: 0,
    memory_position: 0,
    stop_target: 0,
    swipe_direction: 0,
    quick_math: 0,
    tap_count: 0,
    rock_paper_scissors: 0,
    shape_match: 0,
    order_sequence: 0,
    lane_action: 0,
    tension_meter: 0,
    floating_target: 0,
    choice_hazard: 0,
    wire_switch: 0,
    code_puzzle: 0,
    hold_release: 0,
    dial_rotate: 0,
    pattern_grid: 0,
    slider_match: 0,
    word_reflex: 0,
    dual_reflex: 0,
  };
}

export default function App() {
  const [stats, setStats] = useState<UserStats>(loadUserStats);
  const [settings, setSettings] = useState<GameSettings>(loadGameSettings);

  const [screen, setScreen] = useState<GameScreen>('HOME');
  const [activeMode, setActiveMode] = useState<ChallengeModeId>('all');
  const [activeDifficulty, setActiveDifficulty] = useState<DifficultyLevel>(() => loadGameSettings().difficulty);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxRunCombo, setMaxRunCombo] = useState<number>(0);
  const [lives, setLives] = useState<number>(MAX_LIVES);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [dailySolved, setDailySolved] = useState<number>(0);

  const [lifeStatusBanner, setLifeStatusBanner] = useState<{ savedByAd: boolean; remaining: number } | null>(null);
  const [pendingMistake, setPendingMistake] = useState<{ reason: string } | null>(null);
  const [isRewardedAdLoading, setIsRewardedAdLoading] = useState<boolean>(false);
  const [rewardedAdError, setRewardedAdError] = useState<string | null>(null);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isInterim, setIsInterim] = useState<boolean>(false);
  const [interimSuccess, setInterimSuccess] = useState<boolean>(false);
  const [screenShake, setScreenShake] = useState<boolean>(false);

  // End-of-run summary state
  const [gameOverReason, setGameOverReason] = useState<string>('');
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [isDailyComplete, setIsDailyComplete] = useState<boolean>(false);
  const [lastRunAccuracy, setLastRunAccuracy] = useState<number>(0);
  const [lastRunAvgTimeSec, setLastRunAvgTimeSec] = useState<string>('0.00');
  const [lastRunCoinsEarned, setLastRunCoinsEarned] = useState<number>(0);
  const [isPlatformAdLoading, setIsPlatformAdLoading] = useState<boolean>(false);

  // How to Play modal
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);

  // Refs for accurate frame-level & non-stale tracking
  const runChallengesCountRef = useRef<Record<ChallengeType, number>>(createEmptyChallengeCounts());
  const runCorrectCountRef = useRef<number>(0);
  const runMistakeCountRef = useRef<number>(0);
  const runTotalReactionMsRef = useRef<number>(0);
  const challengeShownAtRef = useRef<number>(performance.now());
  const pausedAtRef = useRef<number | null>(null);

  const activeModeRef = useRef<ChallengeModeId>('all');
  const activeDifficultyRef = useRef<DifficultyLevel>(settings.difficulty);
  const scoreRef = useRef<number>(0);
  const maxRunComboRef = useRef<number>(0);

  const timerRef = useRef<number | null>(null);
  const timeRemainingRef = useRef<number>(15000);
  const lastTickTimeRef = useRef<number>(performance.now());
  const isResolvedRef = useRef<boolean>(false);
  const livesRef = useRef<number>(MAX_LIVES);
  const rewardedAdInFlightRef = useRef<boolean>(false);
  const transitionTimeoutRef = useRef<number | null>(null);
  const inputUnlockTimeoutRef = useRef<number | null>(null);
  const [inputLocked, setInputLocked] = useState<boolean>(false);
  const runStartTimeRef = useRef<number>(performance.now());

  const isLight = settings.colorMode === 'light';
  const showBottomNav =
    screen === 'SELECT_CHALLENGE' ||
    screen === 'STATS' ||
    screen === 'ACHIEVEMENTS' ||
    screen === 'SETTINGS';

  // Keep audio & haptics synced with settings
  useEffect(() => {
    soundManager.enabled = settings.soundEnabled;
    soundManager.volume = settings.volume;
    hapticManager.enabled = settings.hapticsEnabled;
  }, [settings]);

  // Safety watchdog: prevent ad loading overlay from ever getting stuck
  useEffect(() => {
    if (!isPlatformAdLoading) return;
    const timeout = setTimeout(() => {
      setIsPlatformAdLoading(false);
    }, 5000);
    return () => clearTimeout(timeout);
  }, [isPlatformAdLoading]);

  // Dynamically synchronize dark/light class, background styles, and browser theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const metaColorScheme = document.querySelector('meta[name="color-scheme"]');

    if (isLight) {
      root.classList.remove('dark');
      root.classList.add('light');
      root.style.colorScheme = 'light';
      root.style.backgroundColor = '#f5f3ff';
      document.body.style.backgroundColor = '#f5f3ff';
      document.body.style.color = '#0f172a';
      if (metaTheme) metaTheme.setAttribute('content', '#f5f3ff');
      if (metaColorScheme) metaColorScheme.setAttribute('content', 'light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
      root.style.backgroundColor = '#09061b';
      document.body.style.backgroundColor = '#09061b';
      document.body.style.color = '#f8fafc';
      if (metaTheme) metaTheme.setAttribute('content', '#09061b');
      if (metaColorScheme) metaColorScheme.setAttribute('content', 'dark');
    }

    try {
      const win = window as unknown as {
        Android?: { setSystemBarTheme?: (light: boolean) => void };
      };
      win.Android?.setSystemBarTheme?.(isLight);
    } catch {
      // Ignore on web browsers
    }
  }, [isLight]);

  // Re-awaken WebAudio when returning from native ads or app background
  useEffect(() => {
    const handleResume = () => {
      soundManager.init();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && document.visibilityState === 'visible') {
        handleResume();
      }
    };

    window.addEventListener('focus', handleResume);
    window.addEventListener('pageshow', handleResume);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleResume);
      window.removeEventListener('pageshow', handleResume);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Finalize & persist stats for either a normal end or daily completion
  const computeAndSaveRunSummary = useCallback(
    (finalScore: number, bestComboInRun: number, completedDaily: boolean) => {
      const correct = runCorrectCountRef.current;
      const mistakes = runMistakeCountRef.current;
      const attempts = correct + mistakes;
      const accuracyPct = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;
      const avgTimeSec =
        correct > 0 ? (runTotalReactionMsRef.current / correct / 1000).toFixed(2) : '0.00';

      const result = updateStatsAfterRun({
        finalScore,
        maxRunCombo: bestComboInRun,
        runChallengesCompleted: runChallengesCountRef.current,
        runCorrectCount: correct,
        runMistakeCount: mistakes,
        runTotalReactionMs: runTotalReactionMsRef.current,
        modeId: activeModeRef.current,
        difficulty: activeDifficultyRef.current,
        completedDaily: completedDaily || (activeModeRef.current !== 'all' && correct > 0),
      });

      setLastRunAccuracy(accuracyPct);
      setLastRunAvgTimeSec(avgTimeSec);
      setLastRunCoinsEarned(result.coinsEarned);
      setIsNewBest(result.isNewBest);
      setIsDailyComplete(completedDaily);
      setStats(result.updatedStats);
    },
    []
  );

  // Start a new run for a chosen mode & difficulty
  const startNewRun = useCallback(
    (modeOverride?: ChallengeModeId, difficultyOverride?: DifficultyLevel) => {
      const targetMode = modeOverride ?? activeModeRef.current;
      const targetDifficulty = difficultyOverride ?? activeDifficultyRef.current;

      activeModeRef.current = targetMode;
      activeDifficultyRef.current = targetDifficulty;
      setActiveMode(targetMode);
      setActiveDifficulty(targetDifficulty);

      rewardedAdInFlightRef.current = false;
      soundManager.init();
      runStartTimeRef.current = performance.now();

      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
        transitionTimeoutRef.current = null;
      }
      if (inputUnlockTimeoutRef.current) {
        clearTimeout(inputUnlockTimeoutRef.current);
        inputUnlockTimeoutRef.current = null;
      }

      isResolvedRef.current = false;
      livesRef.current = MAX_LIVES;
      scoreRef.current = 0;
      maxRunComboRef.current = 0;
      runCorrectCountRef.current = 0;
      runMistakeCountRef.current = 0;
      runTotalReactionMsRef.current = 0;
      pausedAtRef.current = null;

      setLives(MAX_LIVES);
      setIsPaused(false);
      setDailySolved(0);
      setLifeStatusBanner(null);
      setPendingMistake(null);
      setRewardedAdError(null);
      setIsRewardedAdLoading(false);
      setScreenShake(false);
      setInterimSuccess(false);
      setInputLocked(false);
      setIsInterim(false);
      setScore(0);
      setCombo(0);
      setMaxRunCombo(0);
      setIsNewBest(false);
      setIsDailyComplete(false);
      setGameOverReason('');
      preloadRewardedAd();

      runChallengesCountRef.current = createEmptyChallengeCounts();

      // Pre-generate the first challenge during countdown so it mounts with 0ms delay
      const firstChallenge = generateNextChallenge(0, undefined, targetMode, true);
      setCurrentChallenge(firstChallenge);
      timeRemainingRef.current = firstChallenge.durationMs;
      setTimeRemaining(firstChallenge.durationMs);

      setScreen('COUNTDOWN');
    },
    []
  );

  // Handle wrong answer or timeout: pause cleanly BEFORE deducting a life so the player
  // can optionally watch a rewarded ad to keep remaining lives intact across all 3 lives.
  const handleMistake = useCallback(
    (reason: string) => {
      if (isResolvedRef.current || isInterim) return;
      isResolvedRef.current = true;
      setInputLocked(true);
      setIsInterim(true);
      runMistakeCountRef.current += 1;

      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current);
        timerRef.current = null;
      }
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
        transitionTimeoutRef.current = null;
      }
      if (inputUnlockTimeoutRef.current) {
        clearTimeout(inputUnlockTimeoutRef.current);
        inputUnlockTimeoutRef.current = null;
      }

      soundManager.playLifeLost();
      hapticManager.lifeLostBuzz();
      preloadRewardedAd();

      setScreenShake(true);
      setRewardedAdError(null);
      setPendingMistake({ reason });

      transitionTimeoutRef.current = window.setTimeout(() => {
        setScreenShake(false);
      }, 260);
    },
    [isInterim]
  );

  // Resume the exact same game session after protecting a life via ad or using 1 life
  const resumeSameSession = useCallback(
    (savedByAd: boolean, remainingLives: number) => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
        transitionTimeoutRef.current = null;
      }
      if (inputUnlockTimeoutRef.current) {
        clearTimeout(inputUnlockTimeoutRef.current);
        inputUnlockTimeoutRef.current = null;
      }

      setPendingMistake(null);
      setRewardedAdError(null);
      setCombo(0);
      setLifeStatusBanner({ savedByAd, remaining: remainingLives });

      const nextChal = generateNextChallenge(
        runCorrectCountRef.current,
        currentChallenge?.type,
        activeModeRef.current,
        false
      );
      setCurrentChallenge(nextChal);
      timeRemainingRef.current = nextChal.durationMs;
      setTimeRemaining(nextChal.durationMs);
      setIsInterim(false);
      setIsPaused(false);
      setScreen('PLAYING');
      lastTickTimeRef.current = performance.now();
      challengeShownAtRef.current = performance.now();

      inputUnlockTimeoutRef.current = window.setTimeout(() => {
        isResolvedRef.current = false;
        setInputLocked(false);
        lastTickTimeRef.current = performance.now();
        challengeShownAtRef.current = performance.now();
      }, 120);

      transitionTimeoutRef.current = window.setTimeout(() => {
        setLifeStatusBanner(null);
      }, 1150);
    },
    [currentChallenge]
  );

  // Optional rewarded ad flow: preserves current lives untouched across ALL 3 lives
  const handleWatchAdProtectLife = async () => {
    if (rewardedAdInFlightRef.current || isRewardedAdLoading || !pendingMistake) {
      return;
    }
    rewardedAdInFlightRef.current = true;
    setIsRewardedAdLoading(true);
    setRewardedAdError(null);

    try {
      const result = await showRewardedAd();
      forceRepaint();
      soundManager.init();

      if (result.rewarded) {
        soundManager.playLifeSaved();
        hapticManager.successCombo();
        resumeSameSession(true, livesRef.current);
      } else {
        setRewardedAdError(
          result.unavailable
            ? 'Ad is unavailable right now. You can retry, use a life, or cancel.'
            : 'Watch the full ad to protect your remaining lives.'
        );
      }
    } catch {
      setRewardedAdError('Ad could not load right now. You can retry, use a life, or cancel.');
    } finally {
      rewardedAdInFlightRef.current = false;
      setIsRewardedAdLoading(false);
    }
  };

  // Optional non-ad continue flow: consumes 1 life and continues the same session
  const handleUseLifeToContinue = () => {
    if (isRewardedAdLoading || !pendingMistake || livesRef.current <= 1) return;
    const remainingLives = Math.max(1, livesRef.current - 1);
    livesRef.current = remainingLives;
    setLives(remainingLives);

    soundManager.playTap();
    hapticManager.lightTap();
    resumeSameSession(false, remainingLives);
  };

  // End the current run from the mistake prompt (Cancel -> Well Done / Summary, Try Again freshly, or Back to Home)
  const finalizeRunFromMistake = async (destination: 'summary' | 'retry' | 'home') => {
    if (isRewardedAdLoading) return;
    const reason = pendingMistake?.reason || 'Run ended.';

    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = null;
    }
    if (inputUnlockTimeoutRef.current) {
      clearTimeout(inputUnlockTimeoutRef.current);
      inputUnlockTimeoutRef.current = null;
    }

    livesRef.current = 0;
    setLives(0);
    setPendingMistake(null);
    setRewardedAdError(null);
    setLifeStatusBanner(null);
    setScreenShake(false);
    setIsPaused(false);

    const runDurationMs = performance.now() - runStartTimeRef.current;
    adManager.recordRunCompleted(scoreRef.current, runDurationMs);
    preloadPlatformAd();

    computeAndSaveRunSummary(scoreRef.current, maxRunComboRef.current, false);
    setGameOverReason(reason);

    if (destination === 'retry' || destination === 'home') {
      if (adManager.shouldShowInterstitial(scoreRef.current)) {
        setIsPlatformAdLoading(true);
        try {
          const shown = await showPlatformAd();
          if (shown) {
            adManager.recordAdShown();
          }
        } catch (err) {
          console.warn('Ad error during run exit:', err);
        } finally {
          setIsPlatformAdLoading(false);
          forceRepaint();
        }
      }
      if (destination === 'retry') {
        startNewRun();
      } else {
        setScreen('HOME');
      }
      return;
    }

    soundManager.playWrong();
    hapticManager.failBuzz();
    setScreen('GAME_OVER');
  };

  // Handle correct answer
  const handleCorrect = useCallback(() => {
    if (isInterim || isResolvedRef.current || !currentChallenge) return;
    isResolvedRef.current = true;
    setInputLocked(true);

    const reactionMs = Math.max(120, Math.min(15000, performance.now() - challengeShownAtRef.current));
    runCorrectCountRef.current += 1;
    runTotalReactionMsRef.current += reactionMs;

    const nextCombo = combo + 1;
    const pointsEarned = calculateChallengePoints(activeDifficultyRef.current, nextCombo, reactionMs);
    const nextScore = scoreRef.current + pointsEarned;

    scoreRef.current = nextScore;
    setScore(nextScore);
    setCombo(nextCombo);
    if (nextCombo > maxRunComboRef.current) {
      maxRunComboRef.current = nextCombo;
      setMaxRunCombo(nextCombo);
    }

    if (activeModeRef.current === 'daily') {
      setDailySolved(runCorrectCountRef.current);
    }

    // Record challenge completion count
    runChallengesCountRef.current[currentChallenge.type] =
      (runChallengesCountRef.current[currentChallenge.type] || 0) + 1;

    // Sound & tactile feedback
    if (nextCombo >= 5 && nextCombo % 5 === 0) {
      soundManager.playCombo(Math.min(nextCombo / 5, 5));
      hapticManager.successCombo();
    } else {
      soundManager.playCorrect();
      hapticManager.lightTap();
    }

    // Snappy interim flash
    setIsInterim(true);
    setInterimSuccess(true);

    if (timerRef.current) {
      cancelAnimationFrame(timerRef.current);
      timerRef.current = null;
    }
    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
    }
    if (inputUnlockTimeoutRef.current) {
      clearTimeout(inputUnlockTimeoutRef.current);
      inputUnlockTimeoutRef.current = null;
    }

    // Complete Daily Challenge after DAILY_TARGET clears!
    if (activeModeRef.current === 'daily' && runCorrectCountRef.current >= DAILY_TARGET) {
      transitionTimeoutRef.current = window.setTimeout(() => {
        setInterimSuccess(false);
        setIsInterim(false);
        const runDurationMs = performance.now() - runStartTimeRef.current;
        adManager.recordRunCompleted(scoreRef.current, runDurationMs);
        preloadPlatformAd();
        computeAndSaveRunSummary(scoreRef.current, maxRunComboRef.current, true);
        setGameOverReason('All 10 Daily Challenges conquered!');
        setScreen('GAME_OVER');
      }, 260);
      return;
    }

    transitionTimeoutRef.current = window.setTimeout(() => {
      setInterimSuccess(false);
      const nextChal = generateNextChallenge(
        runCorrectCountRef.current,
        currentChallenge.type,
        activeModeRef.current,
        false
      );
      setCurrentChallenge(nextChal);
      timeRemainingRef.current = nextChal.durationMs;
      setTimeRemaining(nextChal.durationMs);
      setIsInterim(false);
      lastTickTimeRef.current = performance.now();
      challengeShownAtRef.current = performance.now();

      // Generous grace period so previous touch release never triggers new challenge buttons
      inputUnlockTimeoutRef.current = window.setTimeout(() => {
        isResolvedRef.current = false;
        setInputLocked(false);
      }, 90);
    }, 240);
  }, [isInterim, currentChallenge, combo, computeAndSaveRunSummary]);

  // Timer loop when PLAYING (guaranteed 10s countdown for every challenge; preserves remaining time across Pause/Resume)
  useEffect(() => {
    if (screen !== 'PLAYING' || isInterim || !currentChallenge || pendingMistake || isPaused) {
      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    let remainingMs = timeRemainingRef.current > 0 ? timeRemainingRef.current : currentChallenge.durationMs;
    let expired = false;
    setTimeRemaining(remainingMs);
    lastTickTimeRef.current = performance.now();

    const tick = () => {
      if (expired) return;

      const now = performance.now();
      const delta = now - lastTickTimeRef.current;
      lastTickTimeRef.current = now;

      // Keep RAF loop alive during touch-unlock grace or backgrounding without subtracting time
      if (
        isResolvedRef.current ||
        document.hidden ||
        document.visibilityState === 'hidden' ||
        delta > 350
      ) {
        timerRef.current = requestAnimationFrame(tick);
        return;
      }

      remainingMs = Math.max(0, remainingMs - delta);
      timeRemainingRef.current = remainingMs;
      setTimeRemaining(remainingMs);

      if (remainingMs <= 0) {
        expired = true;
        timerRef.current = null;
        handleMistake("Time's up!");
        return;
      }

      timerRef.current = requestAnimationFrame(tick);
    };

    timerRef.current = requestAnimationFrame(tick);

    return () => {
      expired = true;
      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [screen, isInterim, currentChallenge, pendingMistake, isPaused, handleMistake]);

  // Pause & Resume handlers (preserves exact remaining time & reaction clock)
  const handlePauseGame = () => {
    if (screen !== 'PLAYING' || pendingMistake) return;
    soundManager.playTap();
    pausedAtRef.current = performance.now();
    setIsPaused(true);
  };

  const handleResumeFromPause = () => {
    soundManager.playTap();
    if (pausedAtRef.current !== null) {
      const pausedDuration = performance.now() - pausedAtRef.current;
      challengeShownAtRef.current += pausedDuration;
      pausedAtRef.current = null;
    }
    lastTickTimeRef.current = performance.now();
    setIsPaused(false);
  };

  // Post-Game Over navigation hooks with real Google AdMob interstitial ads
  const handleGameOverRetry = async () => {
    if (adManager.shouldShowInterstitial(scoreRef.current)) {
      setIsPlatformAdLoading(true);
      try {
        const shown = await showPlatformAd();
        if (shown) {
          adManager.recordAdShown();
        }
      } catch (err) {
        console.warn('Ad error during retry:', err);
      } finally {
        setIsPlatformAdLoading(false);
        forceRepaint();
      }
    }
    startNewRun();
  };

  const handleGameOverHome = async () => {
    if (adManager.shouldShowInterstitial(scoreRef.current)) {
      setIsPlatformAdLoading(true);
      try {
        const shown = await showPlatformAd();
        if (shown) {
          adManager.recordAdShown();
        }
      } catch (err) {
        console.warn('Ad error during home transition:', err);
      } finally {
        setIsPlatformAdLoading(false);
        forceRepaint();
      }
    }
    setScreen('HOME');
  };

  // Called when countdown finishes
  const handleCountdownComplete = useCallback(() => {
    if (!currentChallenge) {
      const firstChallenge = generateNextChallenge(
        0,
        undefined,
        activeModeRef.current,
        true
      );
      setCurrentChallenge(firstChallenge);
      timeRemainingRef.current = firstChallenge.durationMs;
      setTimeRemaining(firstChallenge.durationMs);
    }
    isResolvedRef.current = false;
    setIsInterim(false);
    setIsPaused(false);
    challengeShownAtRef.current = performance.now();
    lastTickTimeRef.current = performance.now();
    setScreen('PLAYING');
  }, [currentChallenge]);

  const handleUpdateSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    saveGameSettings(newSettings);
    activeDifficultyRef.current = newSettings.difficulty;
    setActiveDifficulty(newSettings.difficulty);
  };

  const handleResetStats = () => {
    const emptyStats = resetAllStats();
    setStats(emptyStats);
  };

  const timePercent = currentChallenge
    ? (timeRemaining / currentChallenge.durationMs) * 100
    : 100;

  return (
    <div
      className={`fixed inset-0 w-full h-[100dvh] flex flex-col items-center justify-between overflow-hidden select-none font-sans ${
        isLight ? 'bg-[#f5f3ff] text-slate-900' : 'bg-[#09061b] text-slate-100'
      }`}
      style={{
        backgroundColor: isLight ? '#f5f3ff' : '#09061b',
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}
    >
      {/* Background ambient neon lighting & diagonal energy speed-streaks */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{
          backgroundImage: isLight
            ? 'radial-gradient(circle at 12% 10%, rgba(255, 30, 122, 0.08) 0%, transparent 45%), radial-gradient(circle at 88% 88%, rgba(124, 58, 237, 0.08) 0%, transparent 48%)'
            : 'radial-gradient(circle at 18% 12%, rgba(255, 30, 122, 0.22) 0%, transparent 46%), radial-gradient(circle at 84% 78%, rgba(124, 58, 237, 0.24) 0%, transparent 50%), radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.08) 0%, transparent 55%)',
        }}
      >
        {!isLight && (
          <svg
            viewBox="0 0 420 860"
            preserveAspectRatio="none"
            className="w-full h-full opacity-55"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="bgStreakPink" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff1e7a" stopOpacity="0" />
                <stop offset="55%" stopColor="#ff1e7a" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#ff7ac3" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="bgStreakBlue" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
                <stop offset="50%" stopColor="#6366f1" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points="-40,120 140,35 160,55 -20,145" fill="url(#bgStreakPink)" />
            <polygon points="270,220 460,130 470,150 280,245" fill="url(#bgStreakPink)" />
            <polygon points="-30,420 120,350 128,365 -20,435" fill="url(#bgStreakBlue)" />
            <polygon points="290,710 460,600 475,630 305,745" fill="url(#bgStreakPink)" />
            <polygon points="-40,780 130,695 140,710 -30,795" fill="url(#bgStreakBlue)" />
          </svg>
        )}
      </div>

      {/* Interim success flash overlay */}
      <div
        className={`absolute inset-0 pointer-events-none z-40 transition-opacity duration-150 ${
          interimSuccess ? 'opacity-100 flash-green-overlay' : 'opacity-0'
        }`}
      />

      {/* Screen shake / fail flash */}
      <div
        className={`absolute inset-0 pointer-events-none z-40 transition-opacity duration-150 ${
          screenShake ? 'opacity-100 flash-red-overlay' : 'opacity-0'
        }`}
      />

      {/* Core Mobile-First App Shell */}
      <div
        className={`relative w-full max-w-md h-full flex flex-col justify-between items-center z-10 ${
          screenShake ? 'animate-shake' : ''
        }`}
      >
        {/* Screen 1: HOME */}
        {screen === 'HOME' && (
          <HomeScreen
            stats={stats}
            colorMode={settings.colorMode}
            onPlayNow={() => {
              soundManager.init();
              soundManager.playTap();
              startNewRun('all', settings.difficulty);
            }}
            onStartDaily={() => {
              soundManager.init();
              soundManager.playTap();
              setScreen('SELECT_CHALLENGE');
            }}
            onOpenAchievements={() => {
              soundManager.playTap();
              setScreen('ACHIEVEMENTS');
            }}
            onOpenRules={() => {
              soundManager.playTap();
              setIsRulesOpen(true);
            }}
            onOpenSettings={() => {
              soundManager.playTap();
              setScreen('SETTINGS');
            }}
          />
        )}

        {/* Screen 2: SELECT CHALLENGE */}
        {screen === 'SELECT_CHALLENGE' && (
          <SelectChallengeScreen
            stats={stats}
            colorMode={settings.colorMode}
            defaultDifficulty={settings.difficulty}
            onBack={() => {
              soundManager.playTap();
              setScreen('HOME');
            }}
            onSelectMode={(modeId, diff) => {
              soundManager.init();
              soundManager.playTap();
              startNewRun(modeId, diff);
            }}
          />
        )}

        {/* Screen 6: STATS */}
        {screen === 'STATS' && (
          <StatsScreen
            stats={stats}
            colorMode={settings.colorMode}
            onBack={() => {
              soundManager.playTap();
              setScreen('HOME');
            }}
            onViewAllAchievements={() => {
              soundManager.playTap();
              setScreen('ACHIEVEMENTS');
            }}
          />
        )}

        {/* Screen 6b: ACHIEVEMENTS */}
        {screen === 'ACHIEVEMENTS' && (
          <AchievementsScreen
            stats={stats}
            colorMode={settings.colorMode}
            onBack={() => {
              soundManager.playTap();
              setScreen('HOME');
            }}
          />
        )}

        {/* Screen 7: SETTINGS */}
        {screen === 'SETTINGS' && (
          <SettingsScreen
            settings={settings}
            onBack={() => {
              soundManager.playTap();
              setScreen('HOME');
            }}
            onUpdateSettings={handleUpdateSettings}
            onResetStats={handleResetStats}
          />
        )}

        {/* Screen 3a: COUNTDOWN */}
        {screen === 'COUNTDOWN' && (
          <CountdownScreen
            onComplete={handleCountdownComplete}
            quickCountdown={settings.quickCountdown}
            colorMode={settings.colorMode}
          />
        )}

        {/* Screen 3b: PLAYING */}
        {screen === 'PLAYING' && currentChallenge && (
          <div className="relative w-full h-full flex flex-col justify-between py-1">
            {/* Top HUD */}
            <HeaderHUD
              score={score}
              combo={combo}
              lives={lives}
              maxLives={MAX_LIVES}
              timeRemainingMs={timeRemaining}
              timeRemainingPercent={timePercent}
              isInterim={isInterim}
              difficulty={activeDifficulty}
              modeId={activeMode}
              dailyProgress={
                activeMode === 'daily'
                  ? { current: Math.min(DAILY_TARGET, dailySolved + 1), target: DAILY_TARGET }
                  : null
              }
              colorMode={settings.colorMode}
              onPause={handlePauseGame}
            />

            {/* Non-blocking Life Protected / Used Toast */}
            {lifeStatusBanner && (
              <div className="pointer-events-none absolute top-28 left-0 right-0 z-30 flex justify-center px-4 animate-fade-in">
                <div
                  className={`px-4 py-2 rounded-full border shadow-lg flex items-center gap-2 text-xs font-bold ${
                    lifeStatusBanner.savedByAd
                      ? isLight
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-emerald-950/95 border-emerald-400/50 text-emerald-200'
                      : isLight
                      ? 'bg-white border-pink-200 text-pink-700'
                      : 'bg-[#1a1142] border-pink-400/50 text-pink-200'
                  }`}
                >
                  {lifeStatusBanner.savedByAd ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Heart className="w-4 h-4 fill-pink-500 text-pink-500 shrink-0" />
                  )}
                  <span>
                    {lifeStatusBanner.savedByAd
                      ? `Lives Safe · All ${lifeStatusBanner.remaining} Intact!`
                      : `${lifeStatusBanner.remaining} of ${MAX_LIVES} ${
                          lifeStatusBanner.remaining === 1 ? 'Life' : 'Lives'
                        } Left`}
                  </span>
                </div>
              </div>
            )}

            {/* Active Challenge Arena */}
            <div
              className={`flex-1 w-full flex flex-col justify-center items-center ${
                isInterim || inputLocked || isPaused ? 'pointer-events-none' : ''
              }`}
            >
              {currentChallenge.type === 'green_circle' && (
                <GreenCircleChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'color_tap' && (
                <ColorTapChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'dont_touch' && (
                <DontTouchChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'find_odd' && (
                <FindOddChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'memory_position' && (
                <MemoryPositionChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'stop_target' && (
                <StopTargetChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'swipe_direction' && (
                <SwipeDirectionChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'quick_math' && (
                <QuickMathChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'tap_count' && (
                <TapCountChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'rock_paper_scissors' && (
                <RPSChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'shape_match' && (
                <ShapeMatchChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'order_sequence' && (
                <OrderSequenceChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'lane_action' && (
                <LaneActionChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  durationMs={currentChallenge.durationMs}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'tension_meter' && (
                <TensionMeterChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'floating_target' && (
                <FloatingTargetChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'choice_hazard' && (
                <DoorHazardChoiceChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'wire_switch' && (
                <WireSwitchChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'code_puzzle' && (
                <CodePuzzleChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'hold_release' && (
                <HoldReleaseChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'dial_rotate' && (
                <DialRotateChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'pattern_grid' && (
                <PatternGridChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'slider_match' && (
                <SliderMatchChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'word_reflex' && (
                <WordReflexChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}

              {currentChallenge.type === 'dual_reflex' && (
                <DualReflexChallenge
                  key={currentChallenge.id}
                  payload={currentChallenge.payload.data as any}
                  instruction={currentChallenge.instruction}
                  colorMode={settings.colorMode}
                  onCorrect={handleCorrect}
                  onWrong={handleMistake}
                />
              )}
            </div>
          </div>
        )}

        {/* Screen 5: WELL DONE! / GAME OVER */}
        {screen === 'GAME_OVER' && (
          <GameOverScreen
            score={score}
            bestScore={stats.bestScore}
            isNewBest={isNewBest}
            maxCombo={maxRunCombo}
            accuracyPct={lastRunAccuracy}
            avgTimeSec={lastRunAvgTimeSec}
            coinsEarned={lastRunCoinsEarned}
            isDailyComplete={isDailyComplete}
            reason={gameOverReason}
            colorMode={settings.colorMode}
            onRetry={handleGameOverRetry}
            onHome={handleGameOverHome}
          />
        )}

        {/* Shared Bottom Tab Bar on Select Challenge, Stats, Achievements, Settings */}
        {showBottomNav && (
          <BottomNavBar
            activeScreen={screen}
            colorMode={settings.colorMode}
            onNavigate={(dest) => {
              soundManager.playTap();
              setScreen(dest);
            }}
          />
        )}
      </div>

      {/* Pause Overlay during Gameplay */}
      {screen === 'PLAYING' && isPaused && !pendingMistake && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#060314]/82 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-modal-title"
        >
          <div
            className={`w-full max-w-xs rounded-[1.85rem] p-6 flex flex-col gap-3.5 text-center ${
              isLight
                ? 'bg-white border-2 border-violet-200 text-slate-900 shadow-2xl'
                : 'neon-modal-frame text-white'
            }`}
          >
            <h3
              id="pause-modal-title"
              className="text-2xl font-black font-display tracking-tight"
            >
              Game Paused
            </h3>
            <p className={`text-xs font-semibold ${isLight ? 'text-slate-500' : 'text-violet-200/80'}`}>
              Score: {score.toLocaleString()} · {lives} {lives === 1 ? 'Life' : 'Lives'} Left
            </p>

            <button
              type="button"
              onClick={handleResumeFromPause}
              className="w-full h-13 rounded-full neon-pink-cta text-white font-black font-display text-base flex items-center justify-center gap-2 active:scale-[0.97] transition-all cursor-pointer mt-1"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Resume</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playTap();
                setIsPaused(false);
                startNewRun();
              }}
              className={`w-full h-12 rounded-full border font-bold font-display text-sm flex items-center justify-center gap-2 active:scale-[0.97] transition-all cursor-pointer ${
                isLight
                  ? 'bg-violet-50 hover:bg-violet-100 border-violet-200 text-violet-900'
                  : 'bg-[#1a1345] hover:bg-[#241b5c] border-violet-400/35 text-white'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restart</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playTap();
                setIsPaused(false);
                setScreen('HOME');
              }}
              className={`w-full h-11 rounded-full font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                isLight
                  ? 'text-slate-500 hover:text-slate-900'
                  : 'text-violet-300 hover:text-white'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Exit to Home</span>
            </button>
          </div>
        </div>
      )}

      {/* How to Play & 211 Mechanics Modal */}
      <RulesModal
        isOpen={isRulesOpen}
        colorMode={settings.colorMode}
        onClose={() => setIsRulesOpen(false)}
      />

      {/* Screen 4: Keep Your Lives Safe! Modal (Rewarded Ad available on ALL 3 lives) */}
      <ContinueChoiceModal
        isOpen={screen === 'PLAYING' && Boolean(pendingMistake)}
        reason={pendingMistake?.reason || ''}
        lives={lives}
        maxLives={MAX_LIVES}
        score={score}
        colorMode={settings.colorMode}
        isAdLoading={isRewardedAdLoading}
        adError={rewardedAdError}
        onWatchAdProtectLife={handleWatchAdProtectLife}
        onUseLifeContinue={handleUseLifeToContinue}
        onTryAgain={() => finalizeRunFromMistake('retry')}
        onEndRun={() => finalizeRunFromMistake('summary')}
        onGoHome={() => finalizeRunFromMistake('home')}
      />

      {/* Seamless overlay while native platform ad bridges */}
      {isPlatformAdLoading && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center select-none animate-fade-in ${
            isLight ? 'bg-[#f5f3ff] text-slate-900' : 'bg-[#09061b] text-white'
          }`}
          style={{ backgroundColor: isLight ? '#f5f3ff' : '#09061b' }}
          role="status"
          aria-live="polite"
        >
          <div className="w-12 h-12 rounded-full border-4 border-pink-500/20 border-t-pink-500 animate-spin mb-4" />
          <p
            className={`text-xs font-black font-display tracking-widest uppercase ${
              isLight ? 'text-slate-600' : 'text-violet-200'
            }`}
          >
            Resuming...
          </p>
        </div>
      )}
    </div>
  );
}
