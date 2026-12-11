import React, { useEffect, useState } from 'react';
import {
  Play,
  Home,
  Target,
  Timer,
  Flame,
  Share2,
  Check,
  Coins,
} from 'lucide-react';
import { ColorMode } from '../types/game';
import { soundManager } from '../utils/audio';
import { hapticManager } from '../utils/haptics';

interface GameOverScreenProps {
  score: number;
  bestScore: number;
  isNewBest: boolean;
  maxCombo: number;
  accuracyPct: number;
  avgTimeSec: string;
  coinsEarned: number;
  isDailyComplete?: boolean;
  reason: string;
  colorMode: ColorMode;
  onRetry: () => void;
  onHome: () => void;
}

/**
 * Celebratory Golden Trophy with Laurel Wreaths and Neon Confetti matching the Well Done screen.
 */
const GoldenTrophyHero: React.FC = () => (
  <svg
    viewBox="0 0 260 128"
    className="w-64 h-30 pointer-events-none select-none drop-shadow-[0_0_24px_rgba(251,191,36,0.4)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="trophyGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="45%" stopColor="#facc15" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id="laurelGold" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#ca8a04" />
      </linearGradient>
    </defs>

    {/* Confetti pieces */}
    <rect x="34" y="20" width="8" height="4" rx="1.5" fill="#ff2e88" transform="rotate(-24 34 20)" />
    <rect x="218" y="24" width="9" height="4" rx="1.5" fill="#38bdf8" transform="rotate(28 218 24)" />
    <rect x="52" y="72" width="7" height="3.5" rx="1.5" fill="#a855f7" transform="rotate(35 52 72)" />
    <rect x="206" y="76" width="8" height="3.5" rx="1.5" fill="#facc15" transform="rotate(-30 206 76)" />
    <circle cx="70" cy="24" r="3" fill="#fde047" />
    <circle cx="192" cy="20" r="2.6" fill="#ff5ca8" />
    <circle cx="42" cy="50" r="2.2" fill="#38bdf8" />
    <circle cx="222" cy="54" r="2.2" fill="#ff2e88" />
    <circle cx="130" cy="10" r="3" fill="#fef08a" />

    {/* Left Laurel Arc */}
    <g fill="url(#laurelGold)" opacity="0.92">
      <path d="M90 105 C62 94, 54 62, 68 32" fill="none" stroke="url(#laurelGold)" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="64" cy="42" rx="6" ry="3.2" transform="rotate(-50 64 42)" />
      <ellipse cx="59" cy="56" rx="6.5" ry="3.2" transform="rotate(-32 59 56)" />
      <ellipse cx="60" cy="72" rx="6.5" ry="3.2" transform="rotate(-12 60 72)" />
      <ellipse cx="67" cy="86" rx="6.5" ry="3.2" transform="rotate(14 67 86)" />
      <ellipse cx="78" cy="98" rx="6.5" ry="3.2" transform="rotate(30 78 98)" />
    </g>

    {/* Right Laurel Arc */}
    <g fill="url(#laurelGold)" opacity="0.92">
      <path d="M170 105 C198 94, 206 62, 192 32" fill="none" stroke="url(#laurelGold)" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="196" cy="42" rx="6" ry="3.2" transform="rotate(50 196 42)" />
      <ellipse cx="201" cy="56" rx="6.5" ry="3.2" transform="rotate(32 201 56)" />
      <ellipse cx="200" cy="72" rx="6.5" ry="3.2" transform="rotate(12 200 72)" />
      <ellipse cx="193" cy="86" rx="6.5" ry="3.2" transform="rotate(-14 193 86)" />
      <ellipse cx="182" cy="98" rx="6.5" ry="3.2" transform="rotate(-30 182 98)" />
    </g>

    {/* Trophy Handles */}
    <path
      d="M101 38 C82 38, 82 67, 104 69"
      fill="none"
      stroke="url(#trophyGold)"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M159 38 C178 38, 178 67, 156 69"
      fill="none"
      stroke="url(#trophyGold)"
      strokeWidth="6"
      strokeLinecap="round"
    />

    {/* Trophy Cup */}
    <path
      d="M98 26 L162 26 L158 58 C156 76, 144 86, 130 86 C116 86, 104 76, 102 58 Z"
      fill="url(#trophyGold)"
    />
    {/* Cup glossy highlight */}
    <path
      d="M106 32 L117 32 L114 64 C112 72, 109 74, 107 62 Z"
      fill="rgba(255,255,255,0.45)"
    />

    {/* Stem & Pedestal */}
    <rect x="122" y="84" width="16" height="17" rx="3" fill="url(#trophyGold)" />
    <rect x="108" y="99" width="44" height="9" rx="4" fill="url(#trophyGold)" />
    <rect x="102" y="107" width="56" height="10" rx="4.5" fill="#b45309" />
  </svg>
);

export const GameOverScreen: React.FC<GameOverScreenProps> = ({
  score,
  bestScore,
  isNewBest,
  maxCombo,
  accuracyPct,
  avgTimeSec,
  coinsEarned,
  isDailyComplete = false,
  reason,
  colorMode,
  onRetry,
  onHome,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const isLight = colorMode === 'light';

  useEffect(() => {
    if ((isNewBest && score > 0) || isDailyComplete) {
      soundManager.playNewBest();
      hapticManager.newBestPattern();
    }
  }, [isNewBest, score, isDailyComplete]);

  const handleShare = async () => {
    const shareText = `I scored ${score.toLocaleString()} in Speed N Tension (${accuracyPct}% accuracy, ${maxCombo}x streak)! Can you beat my reflexes?`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Speed N Tension Score',
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignored
    }
  };

  const bannerTitle = isDailyComplete
    ? 'Daily Clear!'
    : isNewBest && score > 0
    ? 'New Best!'
    : 'Well Done!';

  return (
    <div className="flex-1 w-full h-full flex flex-col justify-between items-center pt-3 pb-4 px-5 z-10 max-w-md mx-auto overflow-hidden">
      {/* Top Bar: Direct Back to Home (Left) + Compact Share (Right) */}
      <div className="w-full shrink-0 flex items-center justify-between pb-1">
        <button
          type="button"
          onClick={onHome}
          aria-label="Back to Home"
          className={`h-10 px-3 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-all active:scale-95 cursor-pointer ${
            isLight
              ? 'bg-white border-violet-200 text-slate-800 hover:bg-violet-50 shadow-xs'
              : 'bg-[#1a1345]/90 border-violet-400/35 text-white hover:border-pink-400/60'
          }`}
        >
          <Home className="w-4 h-4 text-pink-400" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className={`h-10 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
            isLight
              ? 'bg-white border-violet-200 text-slate-700 hover:bg-violet-50 shadow-xs'
              : 'bg-[#1a1345]/90 border-violet-400/35 text-violet-200 hover:text-white hover:border-pink-400/60'
          }`}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Share2 className="w-3.5 h-3.5" />
          )}
          <span>{copied ? 'Copied!' : 'Share'}</span>
        </button>
      </div>

      {/* Middle Scrollable Summary (auto-fits without pushing Home button off-screen) */}
      <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center overflow-y-auto py-1">
        {/* Celebration Trophy + Ribbon Banner */}
        <div className="w-full flex flex-col items-center">
          <div className="scale-90 sm:scale-100 -my-2">
            <GoldenTrophyHero />
          </div>

          {/* Hot-Pink Curved Ribbon Banner */}
          <div className="relative -mt-2 flex items-center justify-center">
            <div
              className="w-6 h-8 -mr-2.5 mt-2 bg-gradient-to-b from-[#b80d5d] to-[#870744] rounded-l-sm -skew-y-6"
              aria-hidden="true"
            />
            <div className="relative z-10 px-8 py-2 rounded-2xl bg-gradient-to-b from-[#ff3a97] via-[#ff1e7a] to-[#d90f68] border border-pink-300/60 shadow-[0_8px_24px_rgba(255,30,122,0.55)]">
              <h2 className="text-2xl font-black font-display tracking-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)] whitespace-nowrap">
                {bannerTitle}
              </h2>
            </div>
            <div
              className="w-6 h-8 -ml-2.5 mt-2 bg-gradient-to-b from-[#b80d5d] to-[#870744] rounded-r-sm skew-y-6"
              aria-hidden="true"
            />
          </div>

          {/* Big Golden Score Readout */}
          <div className="mt-3 flex flex-col items-center">
            <span
              className={`text-xs font-bold tracking-wide uppercase ${
                isLight ? 'text-slate-500' : 'text-violet-100/80'
              }`}
            >
              Score
            </span>
            <span className="text-5xl font-black font-display font-mono-numbers tabular-nums tracking-tight text-[#fde047] drop-shadow-[0_0_20px_rgba(250,204,21,0.45)] leading-tight">
              {score.toLocaleString()}
            </span>

            {/* Coins earned + subtle best/reason line */}
            <div className="mt-1.5 flex items-center gap-2.5 text-xs font-bold">
              {coinsEarned > 0 && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border ${
                    isLight
                      ? 'bg-amber-50 border-amber-200 text-amber-700'
                      : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                  }`}
                >
                  <Coins className="w-3.5 h-3.5" />
                  +{coinsEarned} Coins
                </span>
              )}
              <span className={isLight ? 'text-slate-500' : 'text-violet-300/80'}>
                Best: {bestScore.toLocaleString()}
              </span>
            </div>

            {reason && !isDailyComplete && (
              <p
                className={`mt-1 text-[11px] font-semibold ${
                  isLight ? 'text-rose-600' : 'text-pink-300/80'
                }`}
              >
                {reason}
              </p>
            )}
          </div>
        </div>

        {/* 3-Column Metrics Card */}
        <div
          className={`w-full rounded-2xl p-3.5 mt-3.5 grid grid-cols-3 gap-2 border ${
            isLight
              ? 'bg-white border-violet-200 shadow-lg shadow-violet-900/5'
              : 'neon-card-dark'
          }`}
        >
          <div className="flex flex-col items-center text-center gap-0.5">
            <Target className="w-4 h-4 text-sky-400" />
            <span
              className={`text-[11px] font-semibold ${
                isLight ? 'text-slate-500' : 'text-violet-200/80'
              }`}
            >
              Accuracy
            </span>
            <span
              className={`text-base font-black font-display font-mono-numbers tabular-nums ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {accuracyPct}%
            </span>
          </div>

          <div
            className={`flex flex-col items-center text-center gap-0.5 border-x ${
              isLight ? 'border-slate-200/80' : 'border-violet-400/20'
            }`}
          >
            <Timer className="w-4 h-4 text-cyan-400" />
            <span
              className={`text-[11px] font-semibold ${
                isLight ? 'text-slate-500' : 'text-violet-200/80'
              }`}
            >
              Avg. Time
            </span>
            <span
              className={`text-base font-black font-display font-mono-numbers tabular-nums ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {avgTimeSec}s
            </span>
          </div>

          <div className="flex flex-col items-center text-center gap-0.5">
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
            <span
              className={`text-[11px] font-semibold ${
                isLight ? 'text-slate-500' : 'text-violet-200/80'
              }`}
            >
              Best Streak
            </span>
            <span
              className={`text-base font-black font-display font-mono-numbers tabular-nums ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {maxCombo}
            </span>
          </div>
        </div>
      </div>

      {/* Pinned Bottom Action Buttons — Always Visible Without Scrolling */}
      <div className="w-full shrink-0 flex flex-col gap-2.5 pt-2">
        <button
          type="button"
          onClick={onRetry}
          className="w-full h-13 rounded-full neon-pink-cta text-white font-black font-display text-lg tracking-wide active:scale-[0.97] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-white text-white" />
          <span>Next Challenge</span>
        </button>

        <button
          type="button"
          onClick={onHome}
          className={`w-full h-12 rounded-full border-2 font-bold font-display text-base tracking-wide flex items-center justify-center gap-2.5 active:scale-[0.97] transition-all cursor-pointer ${
            isLight
              ? 'bg-white hover:bg-violet-50 text-slate-800 border-violet-200 shadow-sm'
              : 'bg-[#17113d]/90 hover:bg-[#221957] text-white border-violet-400/50'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </button>
      </div>
    </div>
  );
};
