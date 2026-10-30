import React, { useState } from 'react';
import { Player } from '../types';
import { Dices, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';

interface DiceRollerProps {
  activePlayer: Player;
  onRoll: (result: number) => void;
  disabled: boolean;
  lastRoll: number | null;
}

export const DiceRoller: React.FC<DiceRollerProps> = ({
  activePlayer,
  onRoll,
  disabled,
  lastRoll,
}) => {
  const [isRolling, setIsRolling] = useState(false);
  const [displayValue, setDisplayValue] = useState<number>(lastRoll || 1);

  const handleRoll = () => {
    if (disabled || isRolling) return;

    setIsRolling(true);
    sound.playDiceRoll();

    // Rapid face shuffling for tactile feel
    let count = 0;
    const interval = setInterval(() => {
      setDisplayValue(Math.floor(Math.random() * 6) + 1);
      count++;
      if (count > 8) {
        clearInterval(interval);
        const finalValue = Math.floor(Math.random() * 6) + 1;
        setDisplayValue(finalValue);
        setIsRolling(false);
        onRoll(finalValue);
      }
    }, 60);
  };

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
      <div className="grid grid-cols-3 grid-rows-3 gap-1.5 w-12 h-12 p-1.5 bg-slate-100 rounded-xl shadow-inner border border-slate-300">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="flex items-center justify-center">
            {activeIndices.has(i) && (
              <span className="w-2.5 h-2.5 rounded-full bg-slate-900 shadow-sm" />
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
      {/* Active Player Info */}
      <div className="flex items-center gap-3.5 w-full sm:w-auto">
        <div
          className="relative flex items-center justify-center w-12 h-12 rounded-2xl shadow-lg border-2 text-2xl"
          style={{ backgroundColor: activePlayer.color, borderColor: '#ffffff' }}
        >
          <span>{activePlayer.avatarIcon}</span>
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
          </span>
        </div>
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Giliran Melempar Dadu</span>
            <span aria-hidden="true">·</span>
            <span>{activePlayer.className}</span>
          </div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            {activePlayer.name}
            <span className="text-xs font-mono font-normal text-slate-400">
              (Petak {activePlayer.position})
            </span>
          </h3>
        </div>
      </div>

      {/* Dice & Roll Action */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
        {/* Animated Dice Graphic */}
        <div
          className={`transition-transform duration-150 ${
            isRolling ? 'rotate-12 scale-110' : 'hover:scale-105'
          }`}
        >
          {renderDots(displayValue)}
        </div>

        {/* Big Roll Button */}
        <button
          type="button"
          disabled={disabled || isRolling}
          onClick={handleRoll}
          className={`flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg select-none cursor-pointer disabled:cursor-not-allowed ${
            disabled || isRolling
              ? 'bg-slate-800 text-slate-500 border border-slate-700/50 shadow-none'
              : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black shadow-amber-950 active:scale-95'
          }`}
        >
          <Dices className={`w-5 h-5 ${isRolling ? 'animate-spin' : ''}`} />
          <span>{isRolling ? 'Mengocok...' : 'Kocok Dadu'}</span>
        </button>
      </div>
    </div>
  );
};
