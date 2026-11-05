import React from 'react';
import { Player } from '../types';
import { Dices, Sparkles, Lock } from 'lucide-react';

interface PlayerRollWingProps {
  player: Player;
  playerIndex: number;
  totalPlayers: number;
  isActive: boolean;
  onRoll: () => void;
  disabled: boolean;
  isRolling: boolean;
  displayValue: number;
  totalTiles?: number;
}

export const PlayerRollWing: React.FC<PlayerRollWingProps> = ({
  player,
  playerIndex,
  totalPlayers,
  isActive,
  onRoll,
  disabled,
  isRolling,
  displayValue,
  totalTiles = 100,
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
      <div className="grid grid-cols-3 grid-rows-3 gap-0.5 sm:gap-1 w-8 h-8 sm:w-9 sm:h-9 p-1 bg-slate-100 rounded-lg shadow-inner border border-slate-300">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="flex items-center justify-center">
            {activeIndices.has(i) && (
              <span className="w-1.5 h-1.5 rounded-full bg-slate-900 shadow-sm" />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className={`relative flex flex-col justify-between p-2.5 sm:p-3 md:p-3.5 rounded-2xl border transition-all duration-300 ${
        isActive
          ? 'bg-slate-900 border-amber-500/90 ring-2 ring-amber-400/50 shadow-xl shadow-amber-950/30'
          : 'bg-slate-900/60 border-slate-800 opacity-60'
      }`}
    >
      {/* Top Tag & Status */}
      <div className="flex items-center justify-between gap-1 text-[11px] mb-2">
        <span className="text-slate-400 font-semibold flex items-center gap-1.5 truncate">
          <span
            className="w-2.5 h-2.5 rounded-full inline-block shrink-0 border border-white/60"
            style={{ backgroundColor: player.color }}
          />
          <span>Pemain #{playerIndex + 1}</span>
        </span>
        {isActive ? (
          <span className="flex items-center gap-1 font-extrabold text-amber-400 bg-amber-950/90 px-2 py-0.5 rounded-full border border-amber-500/70 animate-pulse text-[10px] shrink-0">
            <Sparkles className="w-3 h-3" />
            GILIRAN KAMU!
          </span>
        ) : (
          <span className="flex items-center gap-1 text-slate-500 text-[10px] shrink-0">
            <Lock className="w-3 h-3" />
            Menunggu
          </span>
        )}
      </div>

      {/* Player Identity */}
      <div className="flex items-center gap-2 mb-2.5">
        <div
          className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl shadow border-2 text-lg shrink-0"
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
          <h4 className="text-xs sm:text-sm font-bold text-white truncate leading-tight">
            {player.name}
          </h4>
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="text-[10px] sm:text-[11px] text-slate-400 truncate">
              Petak <span className="font-mono text-slate-200 font-bold">{player.position}</span>
            </p>
            {totalTiles - player.position <= 5 && totalTiles - player.position > 0 && (
              <span className="text-[9px] font-extrabold text-amber-300 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-600/60 leading-none">
                Butuh {totalTiles - player.position}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Dice face preview & Dedicated Roll Button */}
      <div className="flex items-center gap-2 mt-auto pt-2 border-t border-slate-800/80">
        {isActive && (
          <div className={`transition-transform duration-150 shrink-0 ${isRolling ? 'rotate-12 scale-105' : ''}`}>
            {renderDots(displayValue)}
          </div>
        )}

        <button
          type="button"
          disabled={!canRoll}
          onClick={onRoll}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-black text-xs tracking-wide transition-all shadow select-none ${
            canRoll
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-950 cursor-pointer active:scale-95'
              : 'bg-slate-800/80 text-slate-500 border border-slate-750 cursor-not-allowed'
          }`}
        >
          <Dices className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isRolling && isActive ? 'animate-spin' : ''}`} />
          <span className="truncate">
            {isRolling && isActive
              ? 'Mengocok...'
              : isActive
              ? `Kocok Dadu P${playerIndex + 1}`
              : 'Bukan Giliran'}
          </span>
        </button>
      </div>
    </div>
  );
};
