import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Volume2,
  VolumeX,
  Smartphone,
  Moon,
  Info,
  Star,
  Shield,
  ChevronRight,
  Trash2,
  X,
  Zap,
  ArrowLeft,
} from 'lucide-react';
import { DifficultyLevel, GameSettings } from '../types/game';
import { soundManager } from '../utils/audio';
import { hapticManager } from '../utils/haptics';
import { DIFFICULTY_META } from '../utils/difficulty';

interface SettingsScreenProps {
  settings: GameSettings;
  onBack: () => void;
  onUpdateSettings: (settings: GameSettings) => void;
  onResetStats: () => void;
}

type InfoSheetType = 'about' | 'rate' | 'privacy' | null;

const DIFFICULTIES: DifficultyLevel[] = ['easy', 'medium', 'hard', 'extreme'];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onBack,
  onUpdateSettings,
  onResetStats,
}) => {
  const [infoSheet, setInfoSheet] = useState<InfoSheetType>(null);
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [ratingSubmitted, setRatingSubmitted] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  const isLight = settings.colorMode === 'light';
  const isDark = !isLight;

  const toggleSound = () => {
    const next = !settings.soundEnabled;
    soundManager.enabled = next;
    onUpdateSettings({ ...settings, soundEnabled: next });
    if (next) soundManager.playTap();
  };

  const toggleHaptics = () => {
    const next = !settings.hapticsEnabled;
    hapticManager.enabled = next;
    onUpdateSettings({ ...settings, hapticsEnabled: next });
    if (next) hapticManager.lightTap();
  };

  const toggleDarkMode = () => {
    const nextMode = isDark ? 'light' : 'dark';
    onUpdateSettings({ ...settings, colorMode: nextMode });
    soundManager.playTap();
  };

  const toggleQuickStart = () => {
    onUpdateSettings({ ...settings, quickCountdown: !settings.quickCountdown });
    soundManager.playTap();
  };

  const selectDifficulty = (diff: DifficultyLevel) => {
    onUpdateSettings({ ...settings, difficulty: diff });
    soundManager.playTap();
    hapticManager.lightTap();
  };

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onResetStats();
    setConfirmReset(false);
    soundManager.playTap();
  };

  return (
    <div className="flex-1 w-full flex flex-col overflow-hidden max-w-md mx-auto">
      {/* Header matching Screen 7 with Back to Home */}
      <div className="w-full shrink-0 px-4 pt-4 pb-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
          className={`min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center transition-all active:scale-90 cursor-pointer shrink-0 ${
            isLight
              ? 'bg-white border-violet-200 text-slate-800 hover:bg-violet-50 shadow-xs'
              : 'bg-[#1a1345]/90 border-violet-400/35 text-white hover:border-pink-400/60'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <SettingsIcon className="w-5 h-5 text-indigo-300 shrink-0" />
        <h2
          className={`text-xl font-black font-display tracking-tight ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}
        >
          Settings
        </h2>
      </div>

      {/* Scrollable Settings Body */}
      <div className="flex-1 overflow-y-auto px-5 pb-5 flex flex-col gap-3">
        {/* Toggles Section */}
        <div
          className={`rounded-2xl border divide-y ${
            isLight
              ? 'bg-white border-violet-200 divide-violet-100 shadow-sm'
              : 'neon-card-dark divide-violet-500/15'
          }`}
        >
          {/* Sound */}
          <div className="px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-indigo-300" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400" />
              )}
              <span className="text-sm font-semibold">Sound</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              aria-label="Toggle Sound"
              onClick={toggleSound}
              className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center cursor-pointer ${
                settings.soundEnabled
                  ? 'bg-pink-500 justify-end shadow-[0_0_12px_rgba(255,30,122,0.5)]'
                  : isLight
                  ? 'bg-slate-300 justify-start'
                  : 'bg-slate-700 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Vibration */}
          <div className="px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-indigo-300" />
              <span className="text-sm font-semibold">Vibration</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.hapticsEnabled}
              aria-label="Toggle Vibration"
              onClick={toggleHaptics}
              className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center cursor-pointer ${
                settings.hapticsEnabled
                  ? 'bg-pink-500 justify-end shadow-[0_0_12px_rgba(255,30,122,0.5)]'
                  : isLight
                  ? 'bg-slate-300 justify-start'
                  : 'bg-slate-700 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Dark Mode */}
          <div className="px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-indigo-300" />
              <span className="text-sm font-semibold">Dark Mode</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              aria-label="Toggle Dark Mode"
              onClick={toggleDarkMode}
              className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center cursor-pointer ${
                isDark
                  ? 'bg-pink-500 justify-end shadow-[0_0_12px_rgba(255,30,122,0.5)]'
                  : 'bg-slate-300 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Quick Start */}
          <div className="px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-amber-400" />
              <span className="text-sm font-semibold">Quick Start</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.quickCountdown}
              aria-label="Toggle Quick Start"
              onClick={toggleQuickStart}
              className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center cursor-pointer ${
                settings.quickCountdown
                  ? 'bg-pink-500 justify-end shadow-[0_0_12px_rgba(255,30,122,0.5)]'
                  : isLight
                  ? 'bg-slate-300 justify-start'
                  : 'bg-slate-700 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>
        </div>

        {/* Difficulty Selector matching Screen 7 */}
        <div
          className={`rounded-2xl p-4 border flex flex-col gap-3 ${
            isLight
              ? 'bg-white border-violet-200 shadow-sm'
              : 'neon-card-dark'
          }`}
        >
          <span className="text-sm font-bold">Difficulty</span>
          <div className="grid grid-cols-4 gap-2">
            {DIFFICULTIES.map((diff) => {
              const meta = DIFFICULTY_META[diff];
              const isSelected = settings.difficulty === diff;
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => selectDifficulty(diff)}
                  className={`min-h-[40px] px-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? meta.activeBg
                      : isLight
                      ? 'bg-violet-50 text-slate-600 border border-violet-200 hover:bg-violet-100'
                      : 'bg-[#120d31] text-indigo-200/80 border border-violet-400/20 hover:border-violet-400/45'
                  }`}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* About / Rate / Privacy List matching Screen 7 */}
        <div
          className={`rounded-2xl border divide-y ${
            isLight
              ? 'bg-white border-violet-200 divide-violet-100 shadow-sm'
              : 'neon-card-dark divide-violet-500/15'
          }`}
        >
          <button
            type="button"
            onClick={() => setInfoSheet('about')}
            className="w-full min-h-[50px] px-4 flex items-center justify-between text-sm font-semibold cursor-pointer hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-3">
              <Info className="w-4 h-4 text-indigo-300" />
              About Us
            </span>
            <ChevronRight className="w-4 h-4 text-indigo-300/70" />
          </button>

          <button
            type="button"
            onClick={() => {
              setRatingSubmitted(false);
              setInfoSheet('rate');
            }}
            className="w-full min-h-[50px] px-4 flex items-center justify-between text-sm font-semibold cursor-pointer hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-3">
              <Star className="w-4 h-4 text-amber-400" />
              Rate the App
            </span>
            <ChevronRight className="w-4 h-4 text-indigo-300/70" />
          </button>

          <button
            type="button"
            onClick={() => setInfoSheet('privacy')}
            className="w-full min-h-[50px] px-4 flex items-center justify-between text-sm font-semibold cursor-pointer hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-indigo-300" />
              Privacy Policy
            </span>
            <ChevronRight className="w-4 h-4 text-indigo-300/70" />
          </button>
        </div>

        {/* Reset Game Data (inline two-tap confirm, no window.confirm) */}
        <div className="pt-1 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleResetClick}
            className={`w-full min-h-[44px] rounded-xl border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              confirmReset
                ? 'bg-rose-600 border-rose-500 text-white'
                : isLight
                ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                : 'border-rose-500/30 text-rose-300 hover:bg-rose-500/10'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            {confirmReset ? 'Tap Again to Confirm Reset' : 'Reset Game Data'}
          </button>
          {confirmReset && (
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="text-xs font-semibold text-indigo-300 py-1 cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Inline Info Sheet Modal */}
      {infoSheet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#060314]/80 animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div
            className={`w-full max-w-sm rounded-3xl p-6 flex flex-col gap-4 ${
              isLight
                ? 'bg-white border border-violet-200 text-slate-900 shadow-2xl'
                : 'neon-modal-frame text-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black font-display">
                {infoSheet === 'about'
                  ? 'About Speed N Tension'
                  : infoSheet === 'rate'
                  ? 'Rate Speed N Tension'
                  : 'Privacy Policy'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoSheet(null)}
                aria-label="Close"
                className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {infoSheet === 'about' && (
              <div className="text-sm leading-relaxed space-y-2 opacity-90">
                <p>
                  <strong>Speed N Tension</strong> is a fast-paced reflex, timing, and precision
                  arcade game featuring 211 unique micro-challenges, 3 lives per run, and 15-second
                  tension timers.
                </p>
                <p className="text-xs opacity-75">Version 1.0 · Built for rapid mobile play</p>
              </div>
            )}

            {infoSheet === 'rate' && (
              <div className="flex flex-col items-center gap-4 py-2">
                {ratingSubmitted ? (
                  <p className="text-sm font-semibold text-emerald-400 text-center">
                    Thank you for rating Speed N Tension {selectedStars} stars!
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-center opacity-85">
                      Enjoying the reflex thrill? Tap a star to rate your experience!
                    </p>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setSelectedStars(star)}
                          aria-label={`${star} stars`}
                          className="p-1.5 cursor-pointer active:scale-90 transition-transform"
                        >
                          <Star
                            className={`w-8 h-8 ${
                              star <= selectedStars
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-500'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRatingSubmitted(true);
                        soundManager.playCombo(2);
                      }}
                      className="w-full h-11 rounded-full neon-pink-cta text-white font-bold text-sm cursor-pointer"
                    >
                      Submit Rating
                    </button>
                  </>
                )}
              </div>
            )}

            {infoSheet === 'privacy' && (
              <div className="text-xs leading-relaxed space-y-2 opacity-90 max-h-60 overflow-y-auto pr-1">
                <p>
                  Speed N Tension stores your high scores, streaks, coins, achievements, and
                  preferences locally on your device. No account login is required.
                </p>
                <p>
                  Optional rewarded ads and post-game interstitial ads are served via Google AdMob
                  using the Android Advertising ID in accordance with Google Play policies.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setInfoSheet(null)}
              className={`w-full h-11 rounded-full font-bold text-sm cursor-pointer ${
                isLight
                  ? 'bg-violet-100 text-violet-900 hover:bg-violet-200'
                  : 'bg-white/10 text-white hover:bg-white/15'
              }`}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
