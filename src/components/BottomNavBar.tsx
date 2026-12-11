import React from 'react';
import { Home, Trophy, Star, Settings } from 'lucide-react';
import { ColorMode, GameScreen } from '../types/game';

interface BottomNavBarProps {
  activeScreen: GameScreen;
  colorMode: ColorMode;
  onNavigate: (screen: 'HOME' | 'STATS' | 'ACHIEVEMENTS' | 'SETTINGS') => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeScreen,
  colorMode,
  onNavigate,
}) => {
  const isLight = colorMode === 'light';

  const tabs: {
    id: 'HOME' | 'STATS' | 'ACHIEVEMENTS' | 'SETTINGS';
    label: string;
    icon: React.ReactNode;
    activeColor: string;
  }[] = [
    {
      id: 'HOME',
      label: 'Home',
      icon: <Home className="w-5 h-5" />,
      activeColor: 'text-pink-400',
    },
    {
      id: 'STATS',
      label: 'Stats',
      icon: <Trophy className="w-5 h-5" />,
      activeColor: 'text-pink-400',
    },
    {
      id: 'ACHIEVEMENTS',
      label: 'Achievements',
      icon: <Star className="w-5 h-5" />,
      activeColor: 'text-amber-400',
    },
    {
      id: 'SETTINGS',
      label: 'Settings',
      icon: <Settings className="w-5 h-5" />,
      activeColor: 'text-indigo-400',
    },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className={`w-full shrink-0 border-t px-2 pt-1.5 pb-2.5 z-30 ${
        isLight
          ? 'bg-white/95 border-violet-200/80 text-slate-600'
          : 'bg-[#0b0722]/95 border-violet-500/20 text-indigo-300/70'
      }`}
    >
      <div className="grid grid-cols-4 items-center max-w-md mx-auto">
        {tabs.map((tab) => {
          const isActive =
            activeScreen === tab.id ||
            (tab.id === 'HOME' && activeScreen === 'SELECT_CHALLENGE');
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-all cursor-pointer active:scale-95 ${
                isActive
                  ? isLight
                    ? 'text-pink-600 font-bold'
                    : `${tab.activeColor} font-bold`
                  : isLight
                  ? 'text-slate-500 hover:text-slate-800'
                  : 'text-indigo-200/60 hover:text-white'
              }`}
            >
              <span
                className={`transition-transform ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              >
                {tab.icon}
              </span>
              <span className="text-[10px] tracking-tight leading-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
