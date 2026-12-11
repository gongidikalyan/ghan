import React from 'react';
import { Pause, Timer, Flame } from 'lucide-react';
import { ChallengeModeId, ColorMode, DifficultyLevel } from '../types/game';
import { DIFFICULTY_META } from '../utils/difficulty';

interface HeaderHUDProps {
  score: number;
  combo: number;
  lives: number;
  maxLives?: number;
  timeRemainingMs: number;
  timeRemainingPercent: number; // 0 to 100
  isInterim: boolean;
  difficulty: DifficultyLevel;
  modeId: ChallengeModeId;
  dailyProgress?: { current: number; target: number } | null;
  colorMode: ColorMode;
  onPause: () => void;
}

/**
 * Glossy neon pink heart icon matching the arcade HUD.
 */
const GlossyHeart: React.FC<{
  alive: boolean;
  isLastLife: boolean;
  isLight: boolean;
}> = ({ alive, isLastLife, isLight }) => (
  <svg
    viewBox="0 0 28 26"
    className={`w-6 h-6 transition-all duration-200 ${
      alive
        ? `drop-shadow-[0_0_8px_rgba(255,30,122,0.65)] ${isLastLife ? 'animate-pulse scale-110' : ''}`
        : 'scale-90 opacity-45'
    }`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="hudHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff5ca8" />
        <stop offset="55%" stopColor="#ff1e7a" />
        <stop offset="100%" stopColor="#d90f68" />
      </linearGradient>
    </defs>
    <path
      d="M14 23.5 C14 23.5 2.5 16.4 2.5 9 C2.5 4.8 5.8 2 9.6 2 C11.9 2 13.3 3.3 14 4.8 C14.7 3.3 16.1 2 18.4 2 C22.2 2 25.5 4.8 25.5 9 C25.5 16.4 14 23.5 14 23.5 Z"
      fill={alive ? 'url(#hudHeartGrad)' : isLight ? '#e2e8f0' : '#261d52'}
      stroke={alive ? '#ff85c0' : isLight ? '#cbd5e1' : '#3d2f75'}
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {alive && (
      <ellipse
        cx="8.4"
        cy="7.5"
        rx="2.2"
        ry="1.2"
        transform="rotate(-32 8.4 7.5)"
        fill="rgba(255,255,255,0.6)"
      />
    )}
  </svg>
);

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  score,
  combo,
  lives,
  maxLives = 3,
  timeRemainingMs,
  timeRemainingPercent,
  isInterim,
  difficulty,
  modeId,
  dailyProgress,
  colorMode,
  onPause,
}) => {
  const isUrgent = timeRemainingPercent <= 30 && !isInterim;
  const isLight = colorMode === 'light';
  const diffMeta = DIFFICULTY_META[difficulty];

  const secondsDisplay = Math.max(0, Math.ceil(timeRemainingMs / 1000));
  const formattedTimer = `00:${String(secondsDisplay).padStart(2, '0')}`;

  return (
    <div className="w-full shrink-0 px-4 pt-3 pb-2 z-20 flex flex-col gap-2.5">
      {/* Row 1: 3 Glossy Pink Hearts (Left) | Score + Circular Pause Button (Right) */}
      <div className="flex items-center justify-between gap-2">
        {/* Lives Counter */}
        <div
          className="flex items-center gap-1.5"
          aria-label={`${lives} of ${maxLives} lives remaining`}
        >
          {Array.from({ length: maxLives }).map((_, idx) => {
            const isAlive = idx < lives;
            const isLastLife = lives === 1 && isAlive;
            return (
              <GlossyHeart
                key={idx}
                alive={isAlive}
                isLastLife={isLastLife}
                isLight={isLight}
              />
            );
          })}

          {/* Compact streak badge if combo >= 2 */}
          {combo >= 2 && (
            <div
              className={`ml-1.5 px-2 py-0.5 rounded-full text-[11px] font-black font-mono-numbers flex items-center gap-0.5 border ${
                isLight
                  ? 'bg-amber-50 border-amber-200 text-amber-600'
                  : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
              }`}
            >
              <Flame className="w-3 h-3 fill-current" />
              <span>{combo}x</span>
            </div>
          )}
        </div>

        {/* Right: Score + Pause Button */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end leading-none">
            <span
              className={`text-[11px] font-semibold tracking-wide ${
                isLight ? 'text-slate-500' : 'text-violet-200/80'
              }`}
            >
              {modeId === 'daily' && dailyProgress
                ? `Daily ${dailyProgress.current}/${dailyProgress.target}`
                : 'Score'}
            </span>
            <span
              className={`text-xl font-black font-display tracking-tight font-mono-numbers tabular-nums mt-0.5 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {score.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
              isLight
                ? 'bg-white border-violet-200 text-slate-800 hover:bg-violet-50 shadow-sm'
                : 'bg-[#1a1242]/90 border-violet-400/50 text-white hover:border-pink-400/70 shadow-[0_0_12px_rgba(139,92,246,0.3)]'
            }`}
          >
            <Pause className="w-4 h-4 fill-current" />
          </button>
        </div>
      </div>

      {/* Row 2: Stopwatch + Neon Pink 00:XX Timer (Left) | Difficulty Pill Badge (Right) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Timer
            className={`w-6 h-6 shrink-0 ${
              isUrgent
                ? 'text-rose-500 animate-pulse'
                : isLight
                ? 'text-slate-700'
                : 'text-white'
            }`}
            strokeWidth={2.2}
          />
          <span
            className={`text-2xl font-black font-display font-mono-numbers tabular-nums tracking-tight ${
              isUrgent
                ? 'text-rose-500 animate-pulse drop-shadow-[0_0_10px_rgba(244,63,94,0.75)]'
                : 'text-[#ff2e88] drop-shadow-[0_0_10px_rgba(255,30,122,0.55)]'
            }`}
            aria-label={`${secondsDisplay} seconds remaining`}
          >
            {formattedTimer}
          </span>
        </div>

        {/* Difficulty Badge (Easy / Medium / Hard / Extreme) */}
        <div
          className={`px-4 py-1 rounded-full border-2 text-xs font-extrabold font-display tracking-wide ${
            isLight
              ? difficulty === 'easy'
                ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                : difficulty === 'medium'
                ? 'bg-amber-50 border-amber-400 text-amber-700'
                : difficulty === 'hard'
                ? 'bg-rose-50 border-rose-400 text-rose-700'
                : 'bg-purple-50 border-purple-400 text-purple-700'
              : `${diffMeta.badgeBg} ${diffMeta.badgeBorder} ${diffMeta.badgeText}`
          }`}
        >
          {diffMeta.label}
        </div>
      </div>

      {/* Row 3: Glowing Hot-Pink Countdown Progress Bar */}
      <div
        className={`w-full h-3 rounded-full overflow-hidden border p-0.5 ${
          isLight
            ? 'bg-violet-100 border-violet-200'
            : 'bg-[#17103b]/90 border-violet-400/35'
        }`}
      >
        <div
          className={`h-full rounded-full transition-colors ${
            isUrgent
              ? 'bg-gradient-to-r from-rose-600 via-pink-500 to-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.85)]'
              : 'bg-gradient-to-r from-[#ff1e7a] via-[#ff3ea5] to-[#f472b6] shadow-[0_0_12px_rgba(255,30,122,0.75)]'
          }`}
          style={{ width: `${Math.max(0, Math.min(100, timeRemainingPercent))}%` }}
        />
      </div>
    </div>
  );
};
