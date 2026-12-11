import React, { useEffect, useRef, useState } from 'react';
import { ColorMode, GreenCirclePayload } from '../../types/game';
import { soundManager } from '../../utils/audio';
import { hapticManager } from '../../utils/haptics';

interface GreenCircleChallengeProps {
  payload: GreenCirclePayload;
  instruction: string;
  colorMode: ColorMode;
  onCorrect: () => void;
  onWrong: (reason: string) => void;
}

export const GreenCircleChallenge: React.FC<GreenCircleChallengeProps> = ({
  payload,
  instruction,
  colorMode,
  onCorrect,
  onWrong,
}) => {
  const [isGreen, setIsGreen] = useState(false);
  const resolvedRef = useRef(false);
  const isLight = colorMode === 'light';

  useEffect(() => {
    resolvedRef.current = false;
    setIsGreen(false);

    const timer = window.setTimeout(() => {
      if (!resolvedRef.current) {
        setIsGreen(true);
        soundManager.playTap();
      }
    }, payload.delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [payload.delayMs]);

  const handleTap = () => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    if (isGreen) {
      hapticManager.lightTap();
      onCorrect();
    } else {
      onWrong('Too early! Wait for green.');
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-between py-4 px-4 select-none">
      {/* Clean prompt box matching Screen 3 mockup */}
      <div
        className={`w-full max-w-xs rounded-2xl px-5 py-3.5 text-center border ${
          isLight
            ? 'bg-white/95 border-violet-200 text-slate-900 shadow-sm'
            : 'bg-[#120d31]/85 border-violet-400/25 text-white shadow-lg shadow-black/40'
        }`}
      >
        <p className="text-base sm:text-lg font-bold tracking-tight leading-snug">
          {instruction || payload.promptLabel}
        </p>
      </div>

      {/* Iconic Neon Pink Ring + Glowing Green Circle Target */}
      <div className="flex-1 flex flex-col items-center justify-center my-4">
        <button
          type="button"
          onPointerDown={handleTap}
          aria-label={isGreen ? 'Tap green circle now' : 'Wait for circle to turn green'}
          className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-500"
        >
          {/* Outer atmospheric halo */}
          <div
            className="absolute inset-0 rounded-full transition-all duration-150"
            style={{
              background: isGreen
                ? 'radial-gradient(circle, rgba(34,197,94,0.38) 0%, rgba(255,30,122,0.22) 55%, transparent 74%)'
                : 'radial-gradient(circle, rgba(255,30,122,0.28) 0%, rgba(124,58,237,0.18) 55%, transparent 74%)',
            }}
          />

          {/* Outer glowing magenta ring */}
          <div
            className={`absolute inset-4 rounded-full border-[5px] transition-all duration-150 ${
              isGreen
                ? 'border-pink-500 shadow-[0_0_28px_rgba(255,30,122,0.75),inset_0_0_20px_rgba(255,30,122,0.35)]'
                : 'border-pink-500/80 animate-pulse-ring shadow-[0_0_22px_rgba(255,30,122,0.55)]'
            }`}
          />

          {/* Inner target circle */}
          <div
            className={`relative w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center border-[6px] transition-all duration-100 ${
              isGreen
                ? 'bg-emerald-500 border-emerald-200 shadow-[0_0_45px_rgba(34,197,94,0.95),inset_0_0_18px_rgba(255,255,255,0.65)] scale-105'
                : isLight
                ? 'bg-violet-950/90 border-pink-400/70 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                : 'bg-[#191145] border-pink-500/60 shadow-[0_0_24px_rgba(255,30,122,0.35)]'
            }`}
          >
            <span
              className={`text-sm font-black font-display uppercase tracking-widest ${
                isGreen ? 'text-white' : 'text-pink-200/90'
              }`}
            >
              {isGreen ? 'TAP!' : 'WAIT...'}
            </span>
          </div>
        </button>

        <p
          className={`mt-4 text-xs font-semibold tracking-wide ${
            isGreen
              ? 'text-emerald-400'
              : isLight
              ? 'text-slate-500'
              : 'text-indigo-200/70'
          }`}
        >
          {isGreen ? 'Green! Tap right now!' : 'Hold steady until it flashes green'}
        </p>
      </div>

      <div className="h-2" />
    </div>
  );
};
