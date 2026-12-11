import React from 'react';
import { Play, Loader2, RotateCcw, Home } from 'lucide-react';
import { ColorMode } from '../types/game';

interface ContinueChoiceModalProps {
  isOpen: boolean;
  reason: string;
  lives: number;
  maxLives: number;
  score: number;
  colorMode: ColorMode;
  isAdLoading: boolean;
  adError: string | null;
  onWatchAdProtectLife: () => void;
  onUseLifeContinue: () => void;
  onTryAgain: () => void;
  onEndRun: () => void;
  onGoHome: () => void;
}

/**
 * Floating cluster of glowing glossy pink hearts sitting above the modal rim.
 */
const FloatingHeartsCluster: React.FC<{ lives: number }> = ({ lives }) => (
  <svg
    viewBox="0 0 180 76"
    className="w-44 h-19 -mb-6 z-10 pointer-events-none select-none drop-shadow-[0_0_18px_rgba(255,30,122,0.65)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="modalHeartMain" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff7ac3" />
        <stop offset="48%" stopColor="#ff1e7a" />
        <stop offset="100%" stopColor="#be0c5c" />
      </linearGradient>
      <linearGradient id="modalHeartSide" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff9bd2" />
        <stop offset="55%" stopColor="#ff2e88" />
        <stop offset="100%" stopColor="#c81063" />
      </linearGradient>
    </defs>

    {/* Burst rays & sparkles */}
    <g stroke="#ff85c0" strokeWidth="2" strokeLinecap="round" opacity="0.85">
      <line x1="89" y1="6" x2="89" y2="14" />
      <line x1="65" y1="12" x2="70" y2="18" />
      <line x1="113" y1="12" x2="108" y2="18" />
      <line x1="40" y1="26" x2="46" y2="29" />
      <line x1="140" y1="26" x2="134" y2="29" />
    </g>
    <circle cx="30" cy="40" r="2.2" fill="#fda4af" />
    <circle cx="150" cy="38" r="2.5" fill="#ff7ac3" />
    <circle cx="52" cy="18" r="1.8" fill="#fbcfe8" />
    <circle cx="128" cy="16" r="1.8" fill="#fbcfe8" />

    {/* Left mini heart */}
    <g transform="translate(36, 32) rotate(-14) scale(0.75)" opacity={lives >= 2 ? 1 : 0.45}>
      <path
        d="M22 36 C22 36 4 25 4 13.5 C4 7.2 9 3 15 3 C18.5 3 20.8 5 22 7.3 C23.2 5 25.5 3 29 3 C35 3 40 7.2 40 13.5 C40 25 22 36 22 36 Z"
        fill="url(#modalHeartSide)"
        stroke="#ff9bd2"
        strokeWidth="1.5"
      />
      <ellipse cx="13" cy="11" rx="3.4" ry="1.8" transform="rotate(-30 13 11)" fill="rgba(255,255,255,0.55)" />
    </g>

    {/* Right mini heart */}
    <g transform="translate(112, 28) rotate(16) scale(0.75)" opacity={lives >= 3 ? 1 : 0.45}>
      <path
        d="M22 36 C22 36 4 25 4 13.5 C4 7.2 9 3 15 3 C18.5 3 20.8 5 22 7.3 C23.2 5 25.5 3 29 3 C35 3 40 7.2 40 13.5 C40 25 22 36 22 36 Z"
        fill="url(#modalHeartSide)"
        stroke="#ff9bd2"
        strokeWidth="1.5"
      />
      <ellipse cx="13" cy="11" rx="3.4" ry="1.8" transform="rotate(-30 13 11)" fill="rgba(255,255,255,0.55)" />
    </g>

    {/* Center hero heart */}
    <g transform="translate(65, 19) scale(1.12)">
      <path
        d="M22 36 C22 36 4 25 4 13.5 C4 7.2 9 3 15 3 C18.5 3 20.8 5 22 7.3 C23.2 5 25.5 3 29 3 C35 3 40 7.2 40 13.5 C40 25 22 36 22 36 Z"
        fill="url(#modalHeartMain)"
        stroke="#ffb6dc"
        strokeWidth="1.6"
      />
      <ellipse cx="13" cy="11" rx="3.6" ry="2" transform="rotate(-30 13 11)" fill="rgba(255,255,255,0.62)" />
    </g>
  </svg>
);

const GlossyPinkHeartIcon: React.FC = () => (
  <svg viewBox="0 0 32 30" className="w-8 h-8 drop-shadow-[0_2px_10px_rgba(255,30,122,0.75)]" aria-hidden="true">
    <defs>
      <linearGradient id="useLifeHeart" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff7ac3" />
        <stop offset="55%" stopColor="#ff1e7a" />
        <stop offset="100%" stopColor="#d90f68" />
      </linearGradient>
    </defs>
    <path
      d="M16 26.8 C16 26.8 3.2 18.6 3.2 10.2 C3.2 5.4 7 2.2 11.4 2.2 C13.9 2.2 15.3 3.7 16 5.2 C16.7 3.7 18.1 2.2 20.6 2.2 C25 2.2 28.8 5.4 28.8 10.2 C28.8 18.6 16 26.8 16 26.8 Z"
      fill="url(#useLifeHeart)"
      stroke="#ff9fd2"
      strokeWidth="1.2"
    />
    <ellipse cx="9.6" cy="8.4" rx="2.5" ry="1.3" transform="rotate(-30 9.6 8.4)" fill="rgba(255,255,255,0.58)" />
  </svg>
);

export const ContinueChoiceModal: React.FC<ContinueChoiceModalProps> = ({
  isOpen,
  reason,
  lives,
  maxLives,
  score,
  colorMode,
  isAdLoading,
  adError,
  onWatchAdProtectLife,
  onUseLifeContinue,
  onTryAgain,
  onEndRun,
  onGoHome,
}) => {
  if (!isOpen) return null;

  const isLight = colorMode === 'light';
  const hasSpareLife = lives > 1;
  const remainingAfterUse = Math.max(0, lives - 1);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-5 bg-[#060314]/82 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="continue-choice-title"
    >
      <div className="w-full max-w-sm flex flex-col items-center">
        {/* Floating Hearts perched on top edge of modal */}
        <FloatingHeartsCluster lives={lives} />

        {/* Glowing Pink-Rimmed Modal Frame */}
        <div
          className={`w-full rounded-[1.85rem] px-5 pt-8 pb-5 flex flex-col gap-4 ${
            isLight
              ? 'bg-white border-2 border-pink-300 text-slate-900 shadow-2xl shadow-pink-500/20'
              : 'neon-modal-frame text-white'
          }`}
        >
          {/* Header & Copy */}
          <div className="text-center flex flex-col items-center gap-1.5">
            <h3
              id="continue-choice-title"
              className="text-2xl font-black font-display tracking-tight leading-tight text-balance"
            >
              {hasSpareLife ? 'Keep Your Lives Safe!' : 'Save Your Last Life!'}
            </h3>

            <p
              className={`text-sm font-medium leading-snug max-w-[270px] ${
                isLight ? 'text-slate-600' : 'text-violet-100/85'
              }`}
            >
              {hasSpareLife
                ? `Watch an ad to continue with all ${lives} lives or use 1 life.`
                : 'Watch an ad to protect your last life and continue your run.'}
            </p>

            {/* Compact Mistake Context + Current Score */}
            <div
              className={`mt-0.5 text-xs font-semibold flex items-center gap-2 ${
                isLight ? 'text-pink-600' : 'text-pink-300/90'
              }`}
            >
              <span>{reason || 'Quick slip!'}</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span className="font-mono-numbers">Score {score.toLocaleString()}</span>
            </div>
          </div>

          {/* Inline Ad Notice */}
          {adError && (
            <p
              role="alert"
              className={`text-xs font-semibold text-center leading-relaxed px-3 py-2 rounded-xl border ${
                isLight
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : 'bg-amber-500/10 border-amber-400/30 text-amber-200'
              }`}
            >
              {adError}
            </p>
          )}

          {/* Side-by-Side Gradient Choice Cards */}
          <div className="grid grid-cols-2 gap-3 mt-1">
            {/* Left Card: Optional Rewarded Ad — ALWAYS available across all 3 lives */}
            <button
              type="button"
              disabled={isAdLoading}
              onClick={onWatchAdProtectLife}
              className="min-h-[126px] rounded-2xl p-3.5 bg-gradient-to-b from-[#ff2d8b] via-[#e81674] to-[#bf0e63] border border-pink-300/75 shadow-[0_0_24px_rgba(255,30,122,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-110 active:scale-[0.97] disabled:opacity-60 transition-all flex flex-col items-center justify-center gap-1.5 text-white cursor-pointer"
            >
              <div className="h-8 flex items-center justify-center">
                {isAdLoading ? (
                  <Loader2 className="w-7 h-7 animate-spin text-white" />
                ) : (
                  <Play className="w-7 h-7 fill-white text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)]" />
                )}
              </div>
              <span className="text-base font-black font-display tracking-tight leading-none">
                {isAdLoading ? 'Loading...' : 'Watch Ad'}
              </span>
              <span className="text-sm font-black font-display text-[#5eff8c] drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)] leading-none mt-0.5">
                {lives === maxLives
                  ? `+${lives} Lives`
                  : hasSpareLife
                  ? `Keep ${lives} Lives`
                  : '+1 Life'}
              </span>
            </button>

            {/* Right Card: Use 1 Life (when spare lives remain) OR Try Again (on last life) */}
            {hasSpareLife ? (
              <button
                type="button"
                disabled={isAdLoading}
                onClick={onUseLifeContinue}
                className={`min-h-[126px] rounded-2xl p-3.5 border active:scale-[0.97] disabled:opacity-50 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  isLight
                    ? 'bg-gradient-to-b from-violet-100 to-indigo-100 border-violet-300 text-indigo-950 hover:from-violet-200 hover:to-indigo-200'
                    : 'bg-gradient-to-b from-[#4f2aad] via-[#3a1f87] to-[#291566] border-violet-300/45 shadow-[0_6px_18px_rgba(15,10,45,0.55),inset_0_1px_0_rgba(255,255,255,0.2)] text-white hover:brightness-110'
                }`}
              >
                <div className="h-8 flex items-center justify-center">
                  <GlossyPinkHeartIcon />
                </div>
                <span className="text-base font-black font-display tracking-tight leading-none">
                  Use 1 Life
                </span>
                <span
                  className={`text-xs font-bold leading-none mt-0.5 ${
                    isLight ? 'text-indigo-700' : 'text-violet-200/90'
                  }`}
                >
                  {remainingAfterUse} {remainingAfterUse === 1 ? 'Life' : 'Lives'} Left
                </span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isAdLoading}
                onClick={onTryAgain}
                className={`min-h-[126px] rounded-2xl p-3.5 border active:scale-[0.97] disabled:opacity-50 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  isLight
                    ? 'bg-gradient-to-b from-violet-100 to-indigo-100 border-violet-300 text-indigo-950 hover:from-violet-200 hover:to-indigo-200'
                    : 'bg-gradient-to-b from-[#4f2aad] via-[#3a1f87] to-[#291566] border-violet-300/45 shadow-[0_6px_18px_rgba(15,10,45,0.55),inset_0_1px_0_rgba(255,255,255,0.2)] text-white hover:brightness-110'
                }`}
              >
                <div className="h-8 flex items-center justify-center">
                  <RotateCcw className="w-7 h-7 text-pink-300" />
                </div>
                <span className="text-base font-black font-display tracking-tight leading-none">
                  Try Again
                </span>
                <span
                  className={`text-xs font-bold leading-none mt-0.5 ${
                    isLight ? 'text-indigo-700' : 'text-violet-200/90'
                  }`}
                >
                  Fresh 3 Lives
                </span>
              </button>
            )}
          </div>

          {/* OR Divider */}
          <div className="flex items-center gap-3 my-0.5">
            <div className={`flex-1 h-px ${isLight ? 'bg-slate-200' : 'bg-violet-400/25'}`} />
            <span
              className={`text-xs font-black font-display tracking-widest uppercase ${
                isLight ? 'text-slate-400' : 'text-violet-200/75'
              }`}
            >
              OR
            </span>
            <div className={`flex-1 h-px ${isLight ? 'bg-slate-200' : 'bg-violet-400/25'}`} />
          </div>

          {/* Bottom Cancel Button (ends run cleanly to summary screen) */}
          <button
            type="button"
            disabled={isAdLoading}
            onClick={onEndRun}
            className={`w-full h-12 rounded-2xl border font-bold font-display text-base tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                : 'bg-[#1a1345]/90 hover:bg-[#231a59] border-violet-400/35 text-white'
            }`}
          >
            Cancel
          </button>

          {/* Direct Home & Restart quick row */}
          <div className="flex items-center justify-center gap-5 pt-0.5">
            <button
              type="button"
              disabled={isAdLoading}
              onClick={onGoHome}
              className={`text-xs font-bold inline-flex items-center justify-center gap-1.5 py-1.5 px-2 transition-colors cursor-pointer disabled:opacity-50 ${
                isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-violet-200/85 hover:text-white'
              }`}
            >
              <Home className="w-3.5 h-3.5 text-pink-400" />
              <span>Back to Home</span>
            </button>

            {hasSpareLife && (
              <button
                type="button"
                disabled={isAdLoading}
                onClick={onTryAgain}
                className={`text-xs font-semibold inline-flex items-center justify-center gap-1.5 py-1.5 px-2 transition-colors cursor-pointer disabled:opacity-50 ${
                  isLight
                    ? 'text-slate-500 hover:text-slate-800'
                    : 'text-violet-300/75 hover:text-white'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart Run</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
