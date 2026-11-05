import { Player, DifficultyMode, DifficultyLevel } from '../types';
import { Trophy, Volume2, VolumeX, Music, HelpCircle, Flame, Award, Sliders, LogOut } from 'lucide-react';

interface ScoreboardProps {
  players: Player[];
  activePlayerIndex: number;
  difficultyMode: DifficultyMode;
  currentAdaptiveLevel: DifficultyLevel;
  soundEnabled: boolean;
  bgmEnabled: boolean;
  bgmVolume: number;
  onToggleSound: () => void;
  onToggleBgm: () => void;
  onChangeBgmVolume: (vol: number) => void;
  onOpenLeaderboard: () => void;
  onOpenTeacherPanel: () => void;
  onOpenRules: () => void;
  onExitGame: () => void;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({
  players,
  activePlayerIndex,
  difficultyMode,
  currentAdaptiveLevel,
  soundEnabled,
  bgmEnabled,
  bgmVolume,
  onToggleSound,
  onToggleBgm,
  onChangeBgmVolume,
  onOpenLeaderboard,
  onOpenTeacherPanel,
  onOpenRules,
  onExitGame,
}) => {
  return (
    <div className="flex flex-col gap-3">
      {/* Top Navbar / Utility Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        {/* Brand & Dynamic Difficulty Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🧭</span>
            <div>
              <h1 className="text-sm sm:text-base font-black tracking-tight text-white flex items-center gap-1.5 flex-wrap">
                <span>GeoTangga</span>
                <span className="text-sky-400 font-bold text-xs sm:text-sm">SMAN 2 Seulimeum</span>
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span>Geografi Edukatif</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400 font-medium">Ular Tangga Pintar</span>
              </div>
            </div>
          </div>

          {/* Dynamic Difficulty Status Indicator */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-850 border border-slate-750 text-xs">
            <span className="text-slate-400">Sistem Kesulitan:</span>
            <span
              className={`font-bold ${
                currentAdaptiveLevel === 'sedang' ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {difficultyMode === 'adaptif'
                ? `Adaptif Dinamis (${currentAdaptiveLevel.toUpperCase()})`
                : currentAdaptiveLevel.toUpperCase()}
            </span>
            {currentAdaptiveLevel === 'sedang' && (
              <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono px-1.5 py-0.5 rounded border border-amber-500/30">
                +1.5x Poin
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons: Music, Sound, Leaderboard, Teacher Mode, Rules */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Background Music (BGM) Toggle & Equalizer */}
          <div className="flex items-center bg-slate-800 rounded-xl border border-slate-700 p-0.5">
            <button
              type="button"
              onClick={onToggleBgm}
              title={bgmEnabled ? 'Matikan Musik Latar (BGM)' : 'Putar Musik Latar (BGM)'}
              className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                bgmEnabled
                  ? 'text-sky-300 hover:text-white bg-sky-950/60 border border-sky-800/80 shadow-sm'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Music className={`w-3.5 h-3.5 ${bgmEnabled ? 'text-sky-400 animate-bounce' : ''}`} />
              <span className="hidden sm:inline font-medium">Musik</span>
              {/* Equalizer animation when playing */}
              {bgmEnabled && (
                <span className="flex items-end gap-0.5 h-3 px-0.5">
                  <span className="w-0.5 h-2 bg-sky-400 rounded-full animate-pulse" />
                  <span className="w-0.5 h-3 bg-sky-300 rounded-full animate-pulse delay-75" />
                  <span className="w-0.5 h-1.5 bg-sky-500 rounded-full animate-pulse delay-150" />
                </span>
              )}
            </button>
          </div>

          {/* Sound Effects (SFX) Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Matikan Efek Suara' : 'Aktifkan Efek Suara'}
            className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
            <span className="hidden sm:inline">SFX</span>
          </button>

          {/* Leaderboard Button */}
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-amber-300 hover:text-amber-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Papan Peringkat</span>
          </button>

          {/* Teacher Mode Button */}
          <button
            type="button"
            onClick={onOpenTeacherPanel}
            className="px-3 py-1.5 rounded-xl bg-sky-950/80 hover:bg-sky-900 text-sky-300 hover:text-sky-200 border border-sky-800/80 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-sky-400" />
            <span>Mode Guru</span>
          </button>

          {/* Rules / Help */}
          <button
            type="button"
            onClick={onOpenRules}
            title="Aturan Main & Petunjuk"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 text-xs transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Exit to Main Menu */}
          {onExitGame && (
            <button
              type="button"
              onClick={onExitGame}
              title="Kembali ke Menu Utama"
              className="px-2.5 py-1.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 hover:text-rose-200 border border-rose-800/60 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Menu</span>
            </button>
          )}
        </div>
      </div>

      {/* Players Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {players.map((player, idx) => {
          const isActive = idx === activePlayerIndex;
          const accuracy =
            player.totalAnswered > 0
              ? Math.round((player.correctAnswers / player.totalAnswered) * 100)
              : 0;

          return (
            <div
              key={player.id}
              className={`relative p-3 rounded-xl border transition-all duration-300 ${
                isActive
                  ? 'bg-slate-850 border-amber-500/80 shadow-lg shadow-amber-950/20 ring-1 ring-amber-500/40'
                  : 'bg-slate-900/80 border-slate-800 opacity-90'
              }`}
            >
              {isActive && (
                <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-700/60">
                  <span>Giliran</span>
                </div>
              )}

              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-base border shadow-sm shrink-0"
                  style={{ backgroundColor: player.color, borderColor: '#ffffff' }}
                >
                  {player.avatarIcon}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-white truncate">{player.name}</h4>
                  <p className="text-[10px] text-slate-400 truncate">{player.className}</p>
                </div>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-1.5 mt-2.5 pt-2 border-t border-slate-800/80 text-center">
                <div>
                  <span className="text-[9px] text-slate-500 block uppercase">Petak</span>
                  <span className="text-xs font-bold font-mono text-slate-200">
                    {player.position}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 block uppercase">Skor</span>
                  <span className="text-xs font-black font-mono text-amber-400">
                    {player.score}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 block uppercase">Akurasi</span>
                  <span className="text-xs font-bold font-mono text-emerald-400">
                    {accuracy}%
                  </span>
                </div>
              </div>

              {/* Streak Flame */}
              {player.streak > 1 && (
                <div className="mt-2 flex items-center justify-center gap-1 text-[10px] font-bold text-orange-400 bg-orange-950/40 py-0.5 rounded border border-orange-800/50">
                  <Flame className="w-3 h-3 text-orange-400 fill-orange-400 animate-pulse" />
                  <span>{player.streak}x Beruntun!</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
