import React, { useEffect } from 'react';
import { Player, LeaderboardEntry } from '../types';
import confetti from 'canvas-confetti';
import { Trophy, Medal, Sparkles, RotateCcw, Award, CheckCircle } from 'lucide-react';
import { sound } from '../utils/audio';

interface GameOverModalProps {
  players: Player[];
  winner: Player;
  turns: number;
  onPlayAgain: () => void;
  onOpenLeaderboard: () => void;
}

export function calculateGeographyTitle(score: number, accuracy: number): string {
  if (accuracy >= 85 && score >= 800) {
    return 'Ahli Kartografer & Geosfer Ulung 🌟';
  } else if (accuracy >= 70 && score >= 500) {
    return 'Penjelajah Nusantara Tangguh 🧭';
  } else if (accuracy >= 50) {
    return 'Kadet Ekspedisi Geografi 🗺️';
  }
  return 'Pengelana Bumi Pemula 🌿';
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  players,
  winner,
  turns,
  onPlayAgain,
  onOpenLeaderboard,
}) => {
  // Fire celebratory confetti on mount
  useEffect(() => {
    sound.playVictory();

    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    const interval = setInterval(() => {
      if (Date.now() > end) {
        clearInterval(interval);
        return;
      }
      confetti({
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        origin: { x: Math.random(), y: Math.random() - 0.2 },
      });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  // Sort players by score
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  const winnerAccuracy =
    winner.totalAnswered > 0
      ? Math.round((winner.correctAnswers / winner.totalAnswered) * 100)
      : 0;
  const title = calculateGeographyTitle(winner.score, winnerAccuracy);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
        {/* Trophy & Badge */}
        <div className="relative">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-500 to-yellow-400 p-0.5 shadow-xl shadow-amber-950/50 flex items-center justify-center">
            <div className="w-full h-full bg-slate-900 rounded-[22px] flex items-center justify-center text-3xl">
              {winner.avatarIcon}
            </div>
          </div>
          <div className="absolute -bottom-2 -right-2 p-1.5 bg-amber-500 rounded-full text-slate-950 shadow-md">
            <Trophy className="w-5 h-5" />
          </div>
        </div>

        {/* Victory Announcement */}
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 block mb-1">
            Selamat Kepada Pemenang!
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            {winner.name}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Kelas {winner.className} · Berhasil mencapai Puncak Geografi dalam {turns} putaran
          </p>

          <div className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-950/70 border border-sky-800 text-sky-300 text-xs font-bold">
            <Award className="w-4 h-4 text-sky-400" />
            <span>Gelar: {title}</span>
          </div>
        </div>

        {/* Final Standings Table */}
        <div className="w-full bg-slate-850/80 rounded-2xl border border-slate-800 p-3.5 space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block text-left px-2">
            Klasemen Akhir Pertandingan
          </span>

          <div className="space-y-1.5">
            {sortedPlayers.map((player, idx) => {
              const acc =
                player.totalAnswered > 0
                  ? Math.round((player.correctAnswers / player.totalAnswered) * 100)
                  : 0;

              return (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${
                    idx === 0
                      ? 'bg-amber-950/30 border-amber-600/50 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold font-mono text-slate-400 w-4 text-center">
                      #{idx + 1}
                    </span>
                    <span className="text-base">{player.avatarIcon}</span>
                    <span className="font-semibold">{player.name}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-amber-400 font-black font-mono">
                        {player.score} Poin
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        Akurasi {acc}% ({player.correctAnswers}/{player.totalAnswered})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 w-full">
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 text-amber-300 border border-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Lihat Papan Peringkat</span>
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-teal-950/40"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Main Lagi</span>
          </button>
        </div>
      </div>
    </div>
  );
};
