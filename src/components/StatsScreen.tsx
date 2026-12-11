import React, { useState } from 'react';
import {
  BarChart3,
  Star,
  Target,
  Timer,
  Trophy,
  Gamepad2,
  Crown,
  Gem,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
} from 'lucide-react';
import { ColorMode, UserStats } from '../types/game';
import { ACHIEVEMENTS_CATALOG } from '../utils/storage';

interface StatsScreenProps {
  stats: UserStats;
  colorMode: ColorMode;
  onBack: () => void;
  onViewAllAchievements: () => void;
}

const MILESTONE_IDS = ['clear_10', 'clear_25', 'clear_50', 'clear_100'];

export const StatsScreen: React.FC<StatsScreenProps> = ({
  stats,
  colorMode,
  onBack,
  onViewAllAchievements,
}) => {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const isLight = colorMode === 'light';

  const accuracyPct =
    stats.totalAttempts > 0
      ? Math.round((stats.totalCorrect / stats.totalAttempts) * 100)
      : 0;

  const avgTimeSec =
    stats.totalCorrect > 0
      ? (stats.totalReactionMs / stats.totalCorrect / 1000).toFixed(2)
      : '0.00';

  const milestoneAchievements = MILESTONE_IDS.map((id) =>
    ACHIEVEMENTS_CATALOG.find((a) => a.id === id)!
  ).filter(Boolean);

  const renderBadgeIcon = (type: string, unlocked: boolean) => {
    const dim = unlocked ? '' : 'opacity-40 grayscale';
    switch (type) {
      case 'star':
        return (
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500/30 to-indigo-600/40 border border-sky-400/40 flex items-center justify-center ${dim}`}>
            <Star className="w-7 h-7 text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.65)]" />
          </div>
        );
      case 'crown':
        return (
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-700/35 border border-amber-400/40 flex items-center justify-center ${dim}`}>
            <Crown className="w-7 h-7 text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.65)]" />
          </div>
        );
      case 'diamond':
        return (
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400/25 to-blue-700/35 border border-cyan-400/40 flex items-center justify-center ${dim}`}>
            <Gem className="w-7 h-7 text-cyan-300 fill-cyan-400/40 drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]" />
          </div>
        );
      default:
        return (
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-400/25 to-amber-700/35 border border-amber-400/40 flex items-center justify-center ${dim}`}>
            <Trophy className="w-7 h-7 text-amber-400 fill-amber-400/40 drop-shadow-[0_0_8px_rgba(251,191,36,0.65)]" />
          </div>
        );
    }
  };

  const challengeBreakdown = [
    { key: 'green_circle', label: 'Green Target Reflex' },
    { key: 'color_tap', label: 'Color Tap' },
    { key: 'dont_touch', label: "Don't Touch" },
    { key: 'find_odd', label: 'Find Odd' },
    { key: 'memory_position', label: 'Memory Grid' },
    { key: 'stop_target', label: 'Stop Target' },
    { key: 'swipe_direction', label: 'Swipe Direction' },
    { key: 'quick_math', label: 'Fast Math' },
    { key: 'tap_count', label: 'Rapid Taps' },
    { key: 'lane_action', label: 'Lane & Dodge' },
    { key: 'tension_meter', label: 'Tension Meters' },
    { key: 'floating_target', label: 'Floating Targets' },
    { key: 'hold_release', label: 'Hold & Release' },
    { key: 'dial_rotate', label: 'Dial & Rotate' },
    { key: 'pattern_grid', label: 'Pattern Grid' },
    { key: 'slider_match', label: 'Precision Slider' },
    { key: 'word_reflex', label: 'Word Reflex' },
    { key: 'dual_reflex', label: 'Dual Reflex' },
  ];

  return (
    <div className="flex-1 w-full flex flex-col overflow-hidden max-w-md mx-auto">
      {/* Header */}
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
        <BarChart3 className="w-5 h-5 text-pink-400 shrink-0" />
        <h2
          className={`text-xl font-black font-display tracking-tight ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}
        >
          Your Stats
        </h2>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 pb-5 flex flex-col gap-3.5">
        {/* Top Hero Total Score Card */}
        <div
          className={`w-full rounded-2xl p-4 flex items-center justify-center gap-4 border ${
            isLight
              ? 'bg-white border-violet-200 shadow-sm'
              : 'bg-gradient-to-r from-[#221958] via-[#2b1f6a] to-[#1e164e] border-violet-400/35 shadow-lg shadow-black/35'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-400/15 flex items-center justify-center shrink-0">
            <Star className="w-8 h-8 text-amber-400 fill-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]" />
          </div>
          <div className="flex flex-col">
            <span
              className={`text-xs font-semibold ${
                isLight ? 'text-slate-500' : 'text-indigo-200/80'
              }`}
            >
              Total Score
            </span>
            <span
              className={`text-3xl font-black font-display font-mono-numbers tracking-tight ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {stats.totalScore.toLocaleString()}
            </span>
          </div>
        </div>

        {/* 2x2 Metrics Grid matching Screen 6 */}
        <div className="grid grid-cols-2 gap-3">
          <div
            className={`rounded-2xl p-4 border flex flex-col items-center text-center gap-1 ${
              isLight
                ? 'bg-white border-violet-200 shadow-sm'
                : 'neon-card-dark'
            }`}
          >
            <Target className="w-6 h-6 text-pink-400 mb-0.5" />
            <span
              className={`text-xs font-semibold ${
                isLight ? 'text-slate-500' : 'text-indigo-200/75'
              }`}
            >
              Accuracy
            </span>
            <span
              className={`text-2xl font-black font-display font-mono-numbers ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {stats.totalAttempts > 0 ? `${accuracyPct}%` : '—'}
            </span>
          </div>

          <div
            className={`rounded-2xl p-4 border flex flex-col items-center text-center gap-1 ${
              isLight
                ? 'bg-white border-violet-200 shadow-sm'
                : 'neon-card-dark'
            }`}
          >
            <Timer className="w-6 h-6 text-sky-400 mb-0.5" />
            <span
              className={`text-xs font-semibold ${
                isLight ? 'text-slate-500' : 'text-indigo-200/75'
              }`}
            >
              Avg. Time
            </span>
            <span
              className={`text-2xl font-black font-display font-mono-numbers ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {stats.totalCorrect > 0 ? `${avgTimeSec}s` : '—'}
            </span>
          </div>

          <div
            className={`rounded-2xl p-4 border flex flex-col items-center text-center gap-1 ${
              isLight
                ? 'bg-white border-violet-200 shadow-sm'
                : 'neon-card-dark'
            }`}
          >
            <Trophy className="w-6 h-6 text-amber-400 mb-0.5" />
            <span
              className={`text-xs font-semibold ${
                isLight ? 'text-slate-500' : 'text-indigo-200/75'
              }`}
            >
              Best Streak
            </span>
            <span
              className={`text-2xl font-black font-display font-mono-numbers ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {stats.bestCombo}
            </span>
          </div>

          <div
            className={`rounded-2xl p-4 border flex flex-col items-center text-center gap-1 ${
              isLight
                ? 'bg-white border-violet-200 shadow-sm'
                : 'neon-card-dark'
            }`}
          >
            <Gamepad2 className="w-6 h-6 text-cyan-400 mb-0.5" />
            <span
              className={`text-xs font-semibold ${
                isLight ? 'text-slate-500' : 'text-indigo-200/75'
              }`}
            >
              Total Plays
            </span>
            <span
              className={`text-2xl font-black font-display font-mono-numbers ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {stats.gamesPlayed}
            </span>
          </div>
        </div>

        {/* Achievements Preview Strip */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-2.5">
            <h3
              className={`text-sm font-bold ${
                isLight ? 'text-slate-800' : 'text-white'
              }`}
            >
              Achievements
            </h3>
            <button
              type="button"
              onClick={onViewAllAchievements}
              className="text-xs font-bold text-pink-400 hover:text-pink-300 inline-flex items-center gap-0.5 cursor-pointer py-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            className={`rounded-2xl p-3.5 border grid grid-cols-4 gap-2 ${
              isLight
                ? 'bg-white border-violet-200 shadow-sm'
                : 'neon-card-dark'
            }`}
          >
            {milestoneAchievements.map((ach) => {
              const unlocked = stats.unlockedAchievements.includes(ach.id);
              return (
                <button
                  key={ach.id}
                  type="button"
                  onClick={onViewAllAchievements}
                  className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                >
                  {renderBadgeIcon(ach.iconType, unlocked)}
                  <span
                    className={`text-xs font-black font-mono-numbers ${
                      unlocked
                        ? isLight
                          ? 'text-slate-900'
                          : 'text-white'
                        : isLight
                        ? 'text-slate-400'
                        : 'text-indigo-300/50'
                    }`}
                  >
                    {ach.milestoneLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Expandable Challenge Mastery Breakdown */}
        <div
          className={`rounded-2xl border overflow-hidden ${
            isLight
              ? 'bg-white border-violet-200'
              : 'bg-[#150f38]/85 border-violet-500/20'
          }`}
        >
          <button
            type="button"
            onClick={() => setShowBreakdown((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold cursor-pointer"
          >
            <span className={isLight ? 'text-slate-700' : 'text-indigo-200'}>
              Challenge Mastery ({stats.totalCorrect} Cleared)
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                showBreakdown ? 'rotate-180' : ''
              } ${isLight ? 'text-slate-400' : 'text-indigo-300'}`}
            />
          </button>

          {showBreakdown && (
            <div className="px-4 pb-3 flex flex-col gap-1.5 border-t border-violet-500/15 pt-2">
              {challengeBreakdown.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between text-xs py-1"
                >
                  <span className={isLight ? 'text-slate-600' : 'text-indigo-200/75'}>
                    {item.label}
                  </span>
                  <span
                    className={`font-bold font-mono-numbers ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {stats.challengesCompleted[item.key] || 0}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
