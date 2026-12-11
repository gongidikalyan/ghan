import React, { useEffect, useState, useMemo } from 'react';
import { ColorMode } from '../types/game';
import { soundManager } from '../utils/audio';

interface CountdownScreenProps {
  onComplete: () => void;
  quickCountdown: boolean;
  colorMode: ColorMode;
}

export const CountdownScreen: React.FC<CountdownScreenProps> = ({
  onComplete,
  quickCountdown,
  colorMode,
}) => {
  const steps = useMemo(
    () => (quickCountdown ? ['READY?', 'GO!'] : ['3', '2', '1', 'GO!']),
    [quickCountdown]
  );
  const [index, setIndex] = useState<number>(0);
  const isLight = colorMode === 'light';

  useEffect(() => {
    if (index >= steps.length) {
      onComplete();
      return;
    }

    if (steps[index] === 'GO!') {
      soundManager.playCountdownGo();
    } else {
      soundManager.playCountdownTick();
    }

    const stepDuration = quickCountdown ? 420 : 520;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const scheduleStep = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        return;
      }
      timer = setTimeout(() => {
        if (!document.hidden && document.visibilityState === 'visible') {
          setIndex((prev) => prev + 1);
        }
      }, stepDuration);
    };

    const handleVisibility = () => {
      if (!document.hidden && document.visibilityState === 'visible') {
        scheduleStep();
      } else if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    scheduleStep();

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (timer) clearTimeout(timer);
    };
  }, [index, steps, quickCountdown, onComplete]);

  const currentText = steps[index] || 'GO!';
  const isGo = currentText === 'GO!';

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center z-10 px-6">
      <div className="relative flex items-center justify-center">
        {/* Neon glow ring behind countdown */}
        <div
          className={`w-48 h-48 rounded-full border-4 flex items-center justify-center transition-all ${
            isGo
              ? 'border-emerald-400/80 shadow-[0_0_50px_rgba(34,255,102,0.55)] bg-emerald-500/10'
              : 'border-pink-500/75 shadow-[0_0_45px_rgba(255,30,122,0.45)] bg-pink-500/10'
          }`}
        >
          <div
            key={currentText}
            className={`text-7xl sm:text-8xl font-black font-display italic tracking-tight uppercase select-none animate-scale-up ${
              isGo
                ? 'text-[#34ff78] drop-shadow-[0_0_24px_rgba(52,255,120,0.75)]'
                : isLight
                ? 'text-slate-900'
                : 'text-white drop-shadow-[0_0_22px_rgba(255,30,122,0.65)]'
            }`}
          >
            {currentText}
          </div>
        </div>
      </div>

      <p
        className={`mt-7 text-xs uppercase tracking-[0.25em] font-bold ${
          isLight ? 'text-violet-700/80' : 'text-violet-200/80'
        }`}
      >
        Stay Focused
      </p>
    </div>
  );
};
