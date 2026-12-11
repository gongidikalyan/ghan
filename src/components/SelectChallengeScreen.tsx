import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Zap,
  Square,
  Timer,
  ArrowLeftRight,
  Flame,
  Star,
} from 'lucide-react';
import {
  ChallengeCategoryFilter,
  ChallengeModeId,
  ColorMode,
  DifficultyLevel,
  UserStats,
} from '../types/game';

interface SelectChallengeScreenProps {
  stats: UserStats;
  colorMode: ColorMode;
  defaultDifficulty: DifficultyLevel;
  onBack: () => void;
  onSelectMode: (modeId: ChallengeModeId, difficulty: DifficultyLevel) => void;
}

interface ChallengeCardSpec {
  id: ChallengeModeId;
  title: string;
  subtitle: string;
  category: Exclude<ChallengeCategoryFilter, 'all'>;
  difficulty: DifficultyLevel;
  difficultyLabel: string;
  diffBg: string;
  cardGradient: string;
  iconBg: string;
  borderClass: string;
  icon: React.ReactNode;
}

const CHALLENGE_CARDS: ChallengeCardSpec[] = [
  {
    id: 'tap_target',
    title: 'Tap the Target',
    subtitle: 'Tap when it turns green!',
    category: 'reflex',
    difficulty: 'easy',
    difficultyLabel: 'Easy',
    diffBg: 'bg-emerald-500 text-white',
    cardGradient: 'from-[#a61b6c] via-[#531a6b] to-[#261653]',
    iconBg: 'bg-gradient-to-br from-pink-500 to-fuchsia-600 shadow-pink-500/40',
    borderClass: 'border-pink-400/50',
    icon: <Zap className="w-7 h-7 text-amber-300 fill-amber-300" />,
  },
  {
    id: 'stop_box',
    title: 'Stop the Box',
    subtitle: 'Tap to stop in the zone!',
    category: 'timing',
    difficulty: 'medium',
    difficultyLabel: 'Medium',
    diffBg: 'bg-amber-400 text-slate-950',
    cardGradient: 'from-[#1464b8] via-[#1c327e] to-[#211852]',
    iconBg: 'bg-gradient-to-br from-sky-400 to-blue-600 shadow-sky-500/40',
    borderClass: 'border-sky-400/50',
    icon: <Square className="w-6 h-6 text-white fill-white/90 rounded-sm" />,
  },
  {
    id: 'timer_zone',
    title: 'Timer Zone',
    subtitle: 'Tap in the time limit!',
    category: 'timing',
    difficulty: 'hard',
    difficultyLabel: 'Hard',
    diffBg: 'bg-rose-500 text-white',
    cardGradient: 'from-[#6d28d9] via-[#451d8a] to-[#241455]',
    iconBg: 'bg-gradient-to-br from-violet-500 to-purple-700 shadow-violet-500/40',
    borderClass: 'border-violet-400/55',
    icon: <Timer className="w-7 h-7 text-white" />,
  },
  {
    id: 'quick_move',
    title: 'Quick Move',
    subtitle: 'Tap the moving target!',
    category: 'precision',
    difficulty: 'extreme',
    difficultyLabel: 'Extreme',
    diffBg: 'bg-purple-600 text-white',
    cardGradient: 'from-[#15803d] via-[#1b4a5e] to-[#271854]',
    iconBg: 'bg-gradient-to-br from-emerald-400 to-green-600 shadow-emerald-500/40',
    borderClass: 'border-emerald-400/50',
    icon: <ArrowLeftRight className="w-7 h-7 text-white stroke-[2.5]" />,
  },
];

const FILTERS: { id: ChallengeCategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'reflex', label: 'Reflex' },
  { id: 'timing', label: 'Timing' },
  { id: 'precision', label: 'Precision' },
];

export const SelectChallengeScreen: React.FC<SelectChallengeScreenProps> = ({
  stats,
  colorMode,
  defaultDifficulty,
  onBack,
  onSelectMode,
}) => {
  const [activeFilter, setActiveFilter] = useState<ChallengeCategoryFilter>('all');
  const isLight = colorMode === 'light';

  const visibleCards =
    activeFilter === 'all'
      ? CHALLENGE_CARDS
      : CHALLENGE_CARDS.filter((c) => c.category === activeFilter);

  return (
    <div className="flex-1 w-full flex flex-col overflow-hidden max-w-md mx-auto">
      {/* Top Bar */}
      <div className="w-full shrink-0 px-4 pt-4 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
          className={`min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
            isLight
              ? 'bg-white border-violet-200 text-slate-800 hover:bg-violet-50 shadow-xs'
              : 'bg-[#1a1345]/90 border-violet-400/35 text-white hover:border-pink-400/60'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h2
          className={`text-lg font-black font-display tracking-tight ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}
        >
          Select Challenge
        </h2>

        {/* Gold Coin Counter */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-sm font-black font-mono-numbers ${
            isLight
              ? 'bg-amber-50 border-amber-200 text-amber-700'
              : 'bg-amber-400/15 border-amber-400/35 text-amber-300'
          }`}
          aria-label={`${stats.coins} coins`}
        >
          <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />
          <span>{stats.coins.toLocaleString()}</span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="w-full shrink-0 px-4 py-2">
        <div className="grid grid-cols-4 gap-2">
          {FILTERS.map((f) => {
            const isActive = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id)}
                className={`min-h-[38px] rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'neon-pink-cta text-white'
                    : isLight
                    ? 'bg-white border border-violet-200 text-slate-600 hover:text-slate-900'
                    : 'bg-[#1a1345]/90 border border-violet-400/20 text-indigo-200/80 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Challenge Mode Cards */}
      <div className="flex-1 overflow-y-auto px-4 pt-2 pb-4 flex flex-col gap-3">
        {visibleCards.map((card) => {
          const modeBest = stats.modeBestScores[card.id] || 0;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectMode(card.id, card.difficulty)}
              className={`w-full text-left rounded-2xl p-3.5 border bg-gradient-to-r ${card.cardGradient} ${card.borderClass} shadow-lg shadow-black/30 active:scale-[0.98] transition-all flex items-center gap-3.5 cursor-pointer`}
            >
              {/* Left Rounded Emblem */}
              <div
                className={`w-15 h-15 rounded-2xl ${card.iconBg} shadow-lg flex items-center justify-center shrink-0 border border-white/25`}
              >
                {card.icon}
              </div>

              {/* Center Title, Subtitle & Difficulty/Best */}
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-black font-display text-white leading-tight truncate">
                  {card.title}
                </h3>
                <p className="text-xs font-medium text-indigo-100/85 mt-0.5 truncate">
                  {card.subtitle}
                </p>
                <div className="mt-2 flex items-center gap-2.5 text-xs">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold leading-tight ${card.diffBg}`}
                  >
                    {card.difficultyLabel}
                  </span>
                  <span className="font-semibold text-white/90 font-mono-numbers">
                    Best: {modeBest.toLocaleString()}
                  </span>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-white/80 shrink-0" />
            </button>
          );
        })}

        {/* Endless Mix (All 211 Mechanics) */}
        {activeFilter === 'all' && (
          <button
            type="button"
            onClick={() => onSelectMode('all', defaultDifficulty)}
            className="w-full text-left rounded-2xl p-3.5 border border-pink-400/45 bg-gradient-to-r from-[#2b145c] via-[#4a145c] to-[#1e1248] shadow-lg shadow-black/30 active:scale-[0.98] transition-all flex items-center gap-3.5 cursor-pointer"
          >
            <div className="w-15 h-15 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-600 shadow-lg shadow-pink-500/35 flex items-center justify-center shrink-0 border border-white/25">
              <Flame className="w-7 h-7 text-white fill-amber-200" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-black font-display text-white leading-tight truncate">
                All 211 Endless Mix
              </h3>
              <p className="text-xs font-medium text-indigo-100/85 mt-0.5 truncate">
                Every reflex, timing &amp; brain mechanic shuffled!
              </p>
              <div className="mt-2 flex items-center gap-2.5 text-xs">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold leading-tight bg-pink-500 text-white capitalize">
                  {defaultDifficulty}
                </span>
                <span className="font-semibold text-white/90 font-mono-numbers">
                  Best: {(stats.modeBestScores.all || stats.bestScore).toLocaleString()}
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-white/80 shrink-0" />
          </button>
        )}
      </div>
    </div>
  );
};
