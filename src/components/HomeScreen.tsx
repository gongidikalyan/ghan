import React from 'react';
import {
  Play,
  Trophy,
  Flame,
  Calendar,
  BarChart3,
  HelpCircle,
  Settings,
} from 'lucide-react';
import { ColorMode, UserStats } from '../types/game';
import { getTodayDateKey } from '../utils/storage';

interface HomeScreenProps {
  stats: UserStats;
  colorMode: ColorMode;
  onPlayNow: () => void;
  onStartDaily: () => void;
  onOpenAchievements: () => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
}

/**
 * Custom neon speedometer arc + stopwatch emblem for the Speed N Tension hero logo.
 */
const SpeedometerEmblem: React.FC<{ isLight: boolean }> = ({ isLight }) => (
  <svg
    viewBox="0 0 280 96"
    className="w-60 h-20 -mb-6 pointer-events-none select-none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="speedArc" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#8b5cf6" />
        <stop offset="50%" stopColor="#ff1e7a" />
        <stop offset="100%" stopColor="#fb7185" />
      </linearGradient>
    </defs>
    {/* Speedometer outer arc */}
    <path
      d="M 55 82 A 86 86 0 0 1 225 82"
      fill="none"
      stroke="url(#speedArc)"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Gauge tick marks */}
    <g stroke={isLight ? '#db2777' : '#ff4d9e'} strokeWidth="2.5" strokeLinecap="round" opacity="0.85">
      <line x1="72" y1="62" x2="80" y2="67" />
      <line x1="94" y1="38" x2="100" y2="46" />
      <line x1="124" y1="22" x2="127" y2="31" />
      <line x1="156" y1="22" x2="153" y2="31" />
      <line x1="186" y1="38" x2="180" y2="46" />
      <line x1="208" y1="62" x2="200" y2="67" />
    </g>
    {/* Speedometer needle pointing high right */}
    <line
      x1="140"
      y1="82"
      x2="184"
      y2="34"
      stroke="#ff1e7a"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <circle cx="140" cy="82" r="5" fill="#ff1e7a" />
  </svg>
);

export const HomeScreen: React.FC<HomeScreenProps> = ({
  stats,
  colorMode,
  onPlayNow,
  onStartDaily,
  onOpenAchievements,
  onOpenRules,
  onOpenSettings,
}) => {
  const isLight = colorMode === 'light';
  const isDailyDoneToday = stats.lastDailyCompletedDate === getTodayDateKey();

  return (
    <div className="flex-1 w-full flex flex-col justify-between items-center py-6 px-5 z-10 max-w-md mx-auto overflow-y-auto">
      {/* Hero Logo Lockup */}
      <div className="w-full flex flex-col items-center text-center pt-3">
        <SpeedometerEmblem isLight={isLight} />

        {/* Dynamic slanted arcade wordmark */}
        <div className="relative flex flex-col items-center">
          <h1
            className={`font-black font-display italic tracking-tight uppercase leading-[0.86] flex flex-col items-center drop-shadow-[0_4px_20px_rgba(255,30,122,0.3)] ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            <span className="text-[2.85rem] sm:text-5xl tracking-tight">SPEED</span>
            <span className="flex items-center gap-3 my-0.5">
              <span className="h-[3px] w-10 rounded-full bg-gradient-to-r from-transparent via-pink-500 to-pink-400" />
              <span className="text-2xl sm:text-3xl font-black text-pink-500 not-italic">N</span>
              <span className="h-[3px] w-10 rounded-full bg-gradient-to-l from-transparent via-pink-500 to-pink-400" />
            </span>
            <span className="text-[2.85rem] sm:text-5xl tracking-tight">TENSION</span>
          </h1>
        </div>

        <p
          className={`mt-4 text-sm sm:text-base font-semibold italic leading-snug text-balance ${
            isLight ? 'text-violet-900/80' : 'text-indigo-100/90'
          }`}
        >
          Test Your Reflexes!
          <br />
          Feel the Thrill!
        </p>
      </div>

      {/* High Score & Best Streak Card */}
      <div className="w-full my-auto py-5 flex flex-col gap-5">
        <div
          className={`w-full rounded-2xl px-4 py-3.5 grid grid-cols-2 divide-x ${
            isLight
              ? 'bg-white border border-violet-200 shadow-md shadow-violet-900/5 divide-violet-100'
              : 'neon-card-dark divide-violet-500/20'
          }`}
        >
          <div className="flex items-center justify-center gap-2.5 pr-2">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-amber-400 fill-amber-400/25" />
            </div>
            <div className="flex flex-col text-left">
              <span
                className={`text-[11px] font-semibold leading-tight ${
                  isLight ? 'text-slate-500' : 'text-indigo-200/75'
                }`}
              >
                High Score
              </span>
              <span
                className={`text-xl font-black font-display font-mono-numbers leading-tight ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {stats.bestScore.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5 pl-3">
            <div className="w-9 h-9 rounded-xl bg-orange-500/15 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-orange-400 fill-orange-400/30" />
            </div>
            <div className="flex flex-col text-left">
              <span
                className={`text-[11px] font-semibold leading-tight ${
                  isLight ? 'text-slate-500' : 'text-indigo-200/75'
                }`}
              >
                Best Streak
              </span>
              <span
                className={`text-xl font-black font-display font-mono-numbers leading-tight ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {stats.bestCombo}
              </span>
            </div>
          </div>
        </div>

        {/* Glowing Hot-Pink PLAY NOW Button */}
        <div className="p-1.5 rounded-full border border-pink-500/45 bg-pink-500/10">
          <button
            type="button"
            onClick={onPlayNow}
            className="w-full h-14 sm:h-15 rounded-full neon-pink-cta text-white font-black font-display text-xl sm:text-2xl tracking-wider uppercase active:scale-[0.98] transition-all flex items-center justify-center gap-3 cursor-pointer"
          >
            <Play className="w-6 h-6 fill-white shrink-0" />
            <span className="whitespace-nowrap">PLAY NOW</span>
          </button>
        </div>

        {/* 2x2 Feature Buttons matching Screen 1 */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onStartDaily}
            className={`relative min-h-[54px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-center gap-2.5 font-bold text-xs sm:text-sm active:scale-[0.97] transition-all cursor-pointer ${
              isLight
                ? 'bg-white border-violet-200 text-slate-800 hover:bg-violet-50 shadow-sm'
                : 'bg-[#17113b]/90 border-violet-400/30 text-white hover:border-pink-400/50 shadow-md shadow-black/30'
            }`}
          >
            {!isDailyDoneToday && (
              <span
                className="absolute top-2 right-2.5 w-2.5 h-2.5 rounded-full bg-pink-500 shadow-[0_0_8px_#ff1e7a]"
                aria-label="Daily challenge available"
              />
            )}
            <Calendar className="w-4 h-4 text-pink-400 shrink-0" />
            <span className="text-left leading-tight">
              Daily
              <br />
              Challenge
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAchievements}
            className={`min-h-[54px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-center gap-2.5 font-bold text-xs sm:text-sm active:scale-[0.97] transition-all cursor-pointer ${
              isLight
                ? 'bg-white border-violet-200 text-slate-800 hover:bg-violet-50 shadow-sm'
                : 'bg-[#17113b]/90 border-violet-400/30 text-white hover:border-pink-400/50 shadow-md shadow-black/30'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-indigo-300 shrink-0" />
            <span className="whitespace-nowrap">Achievements</span>
          </button>

          <button
            type="button"
            onClick={onOpenRules}
            className={`min-h-[48px] px-3.5 py-2.5 rounded-full border flex items-center justify-center gap-2 font-semibold text-xs sm:text-sm active:scale-[0.97] transition-all cursor-pointer ${
              isLight
                ? 'bg-white border-violet-200 text-slate-700 hover:bg-violet-50 shadow-sm'
                : 'bg-[#140e35]/90 border-violet-400/25 text-indigo-100 hover:border-violet-400/50'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-indigo-300 shrink-0" />
            <span className="whitespace-nowrap">How to Play</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className={`min-h-[48px] px-3.5 py-2.5 rounded-full border flex items-center justify-center gap-2 font-semibold text-xs sm:text-sm active:scale-[0.97] transition-all cursor-pointer ${
              isLight
                ? 'bg-white border-violet-200 text-slate-700 hover:bg-violet-50 shadow-sm'
                : 'bg-[#140e35]/90 border-violet-400/25 text-indigo-100 hover:border-violet-400/50'
            }`}
          >
            <Settings className="w-4 h-4 text-indigo-300 shrink-0" />
            <span className="whitespace-nowrap">Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};
