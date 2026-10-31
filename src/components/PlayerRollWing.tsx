import React, { useState } from 'react';
import { Player } from '../types';
import { Dices, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { sound } from '../utils/audio';

interface PlayerRollWingProps {
  player: Player;
  isActive: boolean;
  side: 'left' | 'right';
  label: string;
  onRoll: (result: number) => void;
  disabled: boolean;
  isRolling: boolean;
  displayValue: number;
}

export const PlayerRollWing: React.FC<PlayerRollWingProps> = ({
  player,
  isActive,
  side,
  label,
  onRoll,
  disabled,
  isRolling,
  displayValue,
}) => {
  const canRoll = isActive && !disabled && !isRolling;

  // Render dice dots according to face value 1-6
  const renderDots = (val: number) => {
    const dotPositions: Record<number, number[]> = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
    };

    const activeIndices = new Set(dotPositions[val] || [4]);

    return (
      <div className="grid grid-cols-3 grid-rows-3 gap-1 w-9 h-9 sm:w-10 sm:h-10 p-1 bg-slate-100 rounded-lg shadow-inner border border-slate-300">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="flex items-center justify-center">
            {activeIndices.has(i) && (
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-slate-900 shadow-sm" />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className={`relative flex flex-col justify-between p-3.5 sm:p-4 rounded-2xl border transition-all duration-300 ${
        isActive
          ? 'bg-slate-900 border-amber-500/80 ring-2 ring-amber-400/40 shadow-xl shadow-amber-950/20'
          : 'bg-slate-900/60 border-slate-800 opacity-60'
      }`}
    >
      {/* Side tag & status */}
      <div className="flex items-center justify-between gap-1 text-[11px] mb-2">
        <span className="text-slate-400 font-medium">{label}</span>
        {isActive ? (
          <span className="flex items-center gap-1 font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-600/60 animate-pulse text-[10px]">
            <Sparkles className="w-3 h-3" />
            GILIRAN KAMU!
          </span>
        ) : (
          <span className="flex items-center gap-1 text-slate-500 text-[10px]">
            <Lock className="w-3 h-3" />
            Menunggu
          </span>
        )}
      </div>

      {/* Player identity */}
      <div className="flex items-center gap-2.5 mb-3">
        <div
          className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl shadow border-2 text-xl shrink-0"
          style={{ backgroundColor: player.color, borderColor: '#ffffff' }}
        >
          <span>{player.avatarIcon}</span>
          {isActive && (
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-bold text-white truncate">{player.name}</h4>
          <p className="text-[11px] text-slate-400 truncate">
            {player.className} · Petak <span className="font-mono text-slate-200 font-bold">{player.position}</span>
          </p>
        </div>
      </div>

      {/* Dice face preview & Roll button */}
      <div className="flex items-center gap-2.5 mt-auto pt-2 border-t border-slate-800/80">
        {isActive && (
          <div className={`transition-transform duration-150 shrink-0 ${isRolling ? 'rotate-12 scale-105' : ''}`}>
            {renderDots(displayValue)}
          </div>
        )}

        <button
          type="button"
          disabled={!canRoll}
          onClick={() => onRoll(0)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-black text-xs tracking-wide transition-all shadow select-none ${
            canRoll
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-950 cursor-pointer active:scale-95'
              : 'bg-slate-800/80 text-slate-500 border border-slate-750 cursor-not-allowed'
          }`}
        >
          <Dices className={`w-4 h-4 ${isRolling && isActive ? 'animate-spin' : ''}`} />
          <span>
            {isRolling && isActive
              ? 'Mengocok...'
              : isActive
              ? `Kocok Dadu (${side === 'left' ? 'Kiri' : 'Kanan'})`
              : 'Bukan Giliran'}
          </span>
        </button>
      </div>
    </div>
  );
};
