import React from 'react';
import {
  Star,
  Crown,
  Gem,
  Trophy,
  Flame,
  Zap,
  Calendar,
  Target,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { ColorMode, UserStats } from '../types/game';
import { ACHIEVEMENTS_CATALOG, AchievementDefinition } from '../utils/storage';

interface AchievementsScreenProps {
  stats: UserStats;
  colorMode: ColorMode;
  onBack: () => void;
}

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({
  stats,
  colorMode,
  onBack,
}) => {
  const isLight = colorMode === 'light';
  const unlockedCount = stats.unlockedAchievements.length;

  const renderIcon = (iconType: AchievementDefinition['iconType'], unlocked: boolean) => {
    const cls = unlocked ? '' : 'opacity-45 grayscale';
    switch (iconType) {
      case 'star':
        return <Star className={`w-6 h-6 text-amber-400 fill-amber-400 ${cls}`} />;
      case 'crown':
        return <Crown className={`w-6 h-6 text-amber-400 fill-amber-400 ${cls}`} />;
      case 'diamond':
        return <Gem className={`w-6 h-6 text-cyan-300 fill-cyan-400/35 ${cls}`} />;
      case 'trophy':
        return <Trophy className={`w-6 h-6 text-amber-400 fill-amber-400/35 ${cls}`} />;
      case 'flame':
        return <Flame className={`w-6 h-6 text-orange-400 fill-orange-400/35 ${cls}`} />;
      case 'bolt':
        return <Zap className={`w-6 h-6 text-pink-400 fill-pink-400/35 ${cls}`} />;
      case 'calendar':
        return <Calendar className={`w-6 h-6 text-emerald-400 ${cls}`} />;
      default:
        return <Target className={`w-6 h-6 text-violet-400 ${cls}`} />;
    }
  };

  return (
    <div className="flex-1 w-full flex flex-col overflow-hidden max-w-md mx-auto">
      {/* Header */}
      <div className="w-full shrink-0 px-4 pt-4 pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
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
          <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
          <h2
            className={`text-xl font-black font-display tracking-tight truncate ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            Achievements
          </h2>
        </div>
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-black font-mono-numbers ${
            isLight
              ? 'bg-amber-50 border-amber-200 text-amber-700'
              : 'bg-amber-400/15 border-amber-400/35 text-amber-300'
          }`}
        >
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
          <span>{stats.coins.toLocaleString()}</span>
        </div>
      </div>

      {/* Summary text */}
      <div className="px-5 pb-3 flex items-center gap-2 text-xs font-semibold">
        <span className={isLight ? 'text-slate-600' : 'text-indigo-200/80'}>
          {unlockedCount} of {ACHIEVEMENTS_CATALOG.length} unlocked
        </span>
        <span aria-hidden="true" className="text-violet-400/60">
          ·
        </span>
        <span className="text-pink-400">Earn bonus coins as you play</span>
      </div>

      {/* Achievement List */}
      <div className="flex-1 overflow-y-auto px-5 pb-5 flex flex-col gap-3">
        {ACHIEVEMENTS_CATALOG.map((ach) => {
          const unlocked = stats.unlockedAchievements.includes(ach.id);
          const { current, target } = ach.getProgress(stats);
          const clamped = Math.min(current, target);
          const pct = Math.min(100, Math.round((clamped / Math.max(1, target)) * 100));

          return (
            <div
              key={ach.id}
              className={`rounded-2xl p-3.5 border flex items-center gap-3.5 transition-all ${
                unlocked
                  ? isLight
                    ? 'bg-white border-amber-300 shadow-sm'
                    : 'bg-gradient-to-r from-[#241a5c] to-[#1a1242] border-amber-400/45 shadow-md shadow-black/30'
                  : isLight
                  ? 'bg-white/80 border-violet-200'
                  : 'neon-card-dark'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                  unlocked
                    ? 'bg-amber-400/15 border-amber-400/40'
                    : isLight
                    ? 'bg-slate-100 border-slate-200'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                {renderIcon(ach.iconType, unlocked)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3
                    className={`text-sm font-bold truncate ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {ach.title}
                  </h3>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Done
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-amber-400 font-mono-numbers shrink-0">
                      +{ach.rewardCoins}
                    </span>
                  )}
                </div>

                <p
                  className={`text-xs mt-0.5 ${
                    isLight ? 'text-slate-500' : 'text-indigo-200/70'
                  }`}
                >
                  {ach.description}
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <div
                    className={`flex-1 h-1.5 rounded-full overflow-hidden ${
                      isLight ? 'bg-violet-100' : 'bg-white/10'
                    }`}
                  >
                    <div
                      className={`h-full rounded-full ${
                        unlocked
                          ? 'bg-emerald-400'
                          : 'bg-gradient-to-r from-pink-500 to-violet-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-bold font-mono-numbers shrink-0 ${
                      isLight ? 'text-slate-500' : 'text-indigo-200/80'
                    }`}
                  >
                    {clamped}/{target}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
