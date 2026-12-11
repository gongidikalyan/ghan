import React, { useState } from 'react';
import { X, Heart, ShieldAlert, Zap, CheckCircle2, Lock, Sparkles, Layers } from 'lucide-react';
import { ColorMode } from '../types/game';
import { mechanicsDeckManager } from '../utils/challengeGenerator';

interface RulesModalProps {
  colorMode: ColorMode;
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ colorMode, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'rules' | 'mechanics'>('rules');
  if (!isOpen) return null;

  const isLight = colorMode === 'light';
  const catalog = mechanicsDeckManager.getCatalog();
  const discoveredCount = mechanicsDeckManager.getDiscoveredCount();
  const discoveredPercent = Math.round((discoveredCount / catalog.length) * 100);

  const rules = [
    {
      title: 'TAP THE TARGET (REFLEX)',
      badge: '01',
      desc: 'Watch the neon ring and tap the instant it turns glowing green, or react to Stroop colors, odd icons, and lightning words!',
      icon: '🟢',
    },
    {
      title: 'STOP THE BOX (TIMING)',
      badge: '02',
      desc: 'Lock moving targets, tension meters, bullseyes, bottle flips, and power charges right inside the glowing sweet spot!',
      icon: '⚡',
    },
    {
      title: 'TIMER ZONE & CIRCUITS',
      badge: '03',
      desc: 'Beat the clock on bomb defuse, wire switches, code unlocks, memory grids, and quick math before time runs out!',
      icon: '⏱️',
    },
    {
      title: 'QUICK MOVE (PRECISION)',
      badge: '04',
      desc: 'Dodge incoming lasers, knives, and meteors, swipe directions fast, pop floating targets, and align precision dials!',
      icon: '🎯',
    },
    {
      title: 'HAZARDS, DOORS & TILES',
      badge: '05',
      desc: 'Pick the safe door, dodge trap floors, escape locked boxes, and match magnetic polarities under pressure!',
      icon: '🚪',
    },
    {
      title: 'MEMORY, GRIDS & DUELS',
      badge: '06',
      desc: 'Crack code sequences, copy disappearing paths, solve Lights Out grids, and win split-second reflex duels!',
      icon: '🔐',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060314]/85 backdrop-blur-sm animate-fade-in">
      <div
        className={`w-full max-w-md rounded-3xl p-5 shadow-2xl flex flex-col max-h-[88vh] border ${
          isLight
            ? 'bg-white border-violet-200 text-slate-900 shadow-violet-900/15'
            : 'bg-gradient-to-b from-[#1b1246] to-[#100a2c] border-pink-400/40 text-white shadow-[0_0_32px_rgba(255,30,122,0.22)]'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between pb-3 border-b ${
            isLight ? 'border-slate-100' : 'border-violet-400/20'
          }`}
        >
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-pink-400" />
            <h3 className="text-lg font-black font-display tracking-tight uppercase">
              How to Play · {catalog.length} Games
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                : 'text-violet-300 hover:text-white hover:bg-white/10'
            }`}
            aria-label="Close how to play"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div
          className={`grid grid-cols-2 gap-1.5 p-1 rounded-2xl my-3 border ${
            isLight
              ? 'bg-violet-50 border-violet-200/80'
              : 'bg-[#0b0722] border-violet-400/20'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`py-2 rounded-xl text-xs font-bold font-display uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'rules'
                ? 'bg-gradient-to-r from-[#ff1e7a] to-[#e11d74] text-white shadow-sm shadow-pink-500/35'
                : isLight
                ? 'text-slate-500 hover:text-slate-900'
                : 'text-violet-300 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Game Rules</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mechanics')}
            className={`py-2 rounded-xl text-xs font-bold font-display uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'mechanics'
                ? 'bg-gradient-to-r from-[#ff1e7a] to-[#e11d74] text-white shadow-sm shadow-pink-500/35'
                : isLight
                ? 'text-slate-500 hover:text-slate-900'
                : 'text-violet-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{catalog.length} Games ({discoveredCount})</span>
          </button>
        </div>

        {/* Tab 1: Survival Rules */}
        {activeTab === 'rules' && (
          <div className="flex-1 overflow-y-auto py-1 flex flex-col gap-2.5 pr-1">
            <div
              className={`p-3 rounded-2xl flex items-start gap-2.5 border ${
                isLight
                  ? 'bg-pink-50 border-pink-200'
                  : 'bg-pink-500/12 border-pink-400/30'
              }`}
            >
              <ShieldAlert className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
              <p
                className={`text-xs font-medium leading-relaxed ${
                  isLight ? 'text-pink-900' : 'text-pink-100/90'
                }`}
              >
                <strong className={isLight ? 'text-pink-950 font-bold' : 'text-white font-bold'}>
                  3 LIVES &amp; LIFE PROTECTION:
                </strong>{' '}
                Every run gives you 3 lives and 15 seconds per challenge. On any slip, you can optionally watch an ad to keep all remaining lives safe, or use 1 life and keep going!
              </p>
            </div>

            {rules.map((r) => (
              <div
                key={r.badge}
                className={`p-3 rounded-2xl border flex items-start gap-3 ${
                  isLight
                    ? 'bg-slate-50 border-slate-200/90'
                    : 'bg-[#140e38]/85 border-violet-400/20'
                }`}
              >
                <span className="text-xl mt-0.5">{r.icon}</span>
                <div className="flex flex-col">
                  <span className="text-xs font-black font-display tracking-tight mb-0.5">
                    {r.title}
                  </span>
                  <p className={`text-[11px] leading-normal ${isLight ? 'text-slate-600' : 'text-violet-200/80'}`}>
                    {r.desc}
                  </p>
                </div>
              </div>
            ))}

            <div
              className={`p-3 rounded-2xl flex items-start gap-2.5 border ${
                isLight
                  ? 'bg-amber-50 border-amber-200'
                  : 'bg-amber-500/12 border-amber-400/30'
              }`}
            >
              <Zap className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <p
                className={`text-xs font-medium leading-relaxed ${
                  isLight ? 'text-amber-900' : 'text-amber-100/90'
                }`}
              >
                <strong className={isLight ? 'text-amber-950 font-bold' : 'text-white font-bold'}>
                  SCORING &amp; STREAKS:
                </strong>{' '}
                Every cleared challenge adds +1 to your score. Keep unbroken streaks going to earn bonus coins and unlock achievements!
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: All Mechanics Compendium */}
        {activeTab === 'mechanics' && (
          <div className="flex-1 overflow-y-auto py-1 flex flex-col gap-2 pr-1">
            {/* Discovery Progress Meter */}
            <div
              className={`p-3 rounded-2xl border ${
                isLight
                  ? 'bg-violet-50 border-violet-200'
                  : 'bg-[#171042] border-violet-400/30'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider mb-1.5">
                <span className={isLight ? 'text-violet-900' : 'text-violet-100'}>
                  Discovery Progress
                </span>
                <span className="font-mono-numbers text-pink-400">
                  {discoveredCount} / {catalog.length} ({discoveredPercent}%)
                </span>
              </div>
              <div
                className={`w-full h-2 rounded-full overflow-hidden ${
                  isLight ? 'bg-violet-200/70' : 'bg-[#0b0722]'
                }`}
              >
                <div
                  className="h-full bg-gradient-to-r from-[#ff1e7a] to-fuchsia-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(4, discoveredPercent)}%` }}
                />
              </div>
              <p className={`text-[11px] mt-1.5 leading-tight ${isLight ? 'text-violet-800/80' : 'text-violet-200/75'}`}>
                Play modes and survive longer runs to discover all {catalog.length} unique micro-challenges!
              </p>
            </div>

            {/* Catalog List */}
            <div className="flex flex-col gap-1.5">
              {catalog.map((m) => {
                const isDiscovered = mechanicsDeckManager.isDiscovered(m.index);
                return (
                  <div
                    key={m.id}
                    className={`p-2.5 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                      isDiscovered
                        ? isLight
                          ? 'bg-slate-50 border-slate-200/90'
                          : 'bg-[#140e38]/85 border-violet-400/20'
                        : isLight
                        ? 'bg-slate-100/60 border-slate-200/50 opacity-70'
                        : 'bg-[#0e0929]/70 border-violet-400/10 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                          isLight ? 'bg-white shadow-xs' : 'bg-[#211755]'
                        }`}
                      >
                        {m.icon}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-mono font-bold ${isLight ? 'text-slate-400' : 'text-violet-300/60'}`}>
                            #{m.index.toString().padStart(2, '0')}
                          </span>
                          <span className="text-xs font-black font-display tracking-tight truncate">
                            {m.name}
                          </span>
                        </div>
                        <span className={`text-[10px] leading-tight truncate ${isLight ? 'text-slate-500' : 'text-violet-200/70'}`}>
                          {m.summary}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center">
                      {isDiscovered ? (
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                            isLight
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                          }`}
                        >
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>Seen</span>
                        </span>
                      ) : (
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                            isLight
                              ? 'bg-slate-200/60 border-slate-300/60 text-slate-600'
                              : 'bg-white/5 border-violet-400/20 text-violet-300/70'
                          }`}
                        >
                          <Lock className="w-2.5 h-2.5" />
                          <span>Locked</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Close Button */}
        <div className={`pt-3 border-t mt-2 ${isLight ? 'border-slate-100' : 'border-violet-400/20'}`}>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-full neon-pink-cta text-white font-black font-display text-sm uppercase tracking-wider transition-all active:scale-[0.98] cursor-pointer"
          >
            Got It · Let&apos;s Play!
          </button>
        </div>
      </div>
    </div>
  );
};
