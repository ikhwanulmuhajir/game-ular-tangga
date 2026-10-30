import React, { useState } from 'react';
import { Player, GameSettings } from '../types';
import { Compass, Users, Sparkles, Play, Award, Layers, Music, Volume2, VolumeX } from 'lucide-react';
import { sound } from '../utils/audio';

interface SetupScreenProps {
  settings: GameSettings;
  onUpdateSettings: (s: GameSettings) => void;
  onStartGame: (players: Player[]) => void;
}

const AVATAR_OPTIONS = [
  { icon: '🧭', label: 'Kompas' },
  { icon: '🌋', label: 'Gunung Api' },
  { icon: '🌍', label: 'Globe Bumi' },
  { icon: '🛶', label: 'Perahu Layar' },
  { icon: '🦅', label: 'Elang Jawa' },
  { icon: '🌴', label: 'Flora Tropis' },
  { icon: '🌊', label: 'Ombak Samudra' },
  { icon: '🗺️', label: 'Peta Kartografi' },
];

const COLOR_OPTIONS = [
  '#0ea5e9', // Sky Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#f43f5e', // Rose
  '#8b5cf6', // Violet
  '#14b8a6', // Teal
];

export const SetupScreen: React.FC<SetupScreenProps> = ({
  settings,
  onUpdateSettings,
  onStartGame,
}) => {
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [defaultClassName, setDefaultClassName] = useState<string>('X IPS 1');

  // Initial players configuration
  const [playerConfigs, setPlayerConfigs] = useState<Array<{ name: string; avatar: string; color: string }>>([
    { name: 'Tim Khatulistiwa', avatar: '🧭', color: '#0ea5e9' },
    { name: 'Tim Krakatau', avatar: '🌋', color: '#10b981' },
    { name: 'Tim Wallace', avatar: '🦅', color: '#f59e0b' },
    { name: 'Tim Nusantara', avatar: '🛶', color: '#f43f5e' },
  ]);

  const handleUpdatePlayer = (index: number, field: string, val: string) => {
    setPlayerConfigs((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const handleStart = () => {
    sound.playDiceRoll();

    const preparedPlayers: Player[] = playerConfigs.slice(0, playerCount).map((cfg, idx) => ({
      id: `p-${idx + 1}-${Date.now()}`,
      name: cfg.name.trim() || `Pemain ${idx + 1}`,
      className: defaultClassName.trim() || 'Kelas Geografi',
      color: cfg.color,
      avatarIcon: cfg.avatar,
      position: 1,
      score: 0,
      streak: 0,
      maxStreak: 0,
      correctAnswers: 0,
      totalAnswered: 0,
      lastDice: null,
    }));

    onStartGame(preparedPlayers);
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-4 sm:p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl space-y-6">
      {/* Hero Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-sky-500/20 to-blue-600/30 border border-sky-500/30 text-sky-400 mb-1">
          <Compass className="w-8 h-8 animate-spin-slow" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
          GeoTangga <span className="text-sky-400">SMAN 2 Seulimeum</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">
          Game ular tangga edukatif geografi interaktif dengan sistem kesulitan adaptif, soal 2 pilihan ganda, dan kompetisi sehat kelas!
        </p>
      </div>

      {/* Classroom & Player Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Class name */}
        <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
          <label className="block text-xs font-bold text-slate-300">
            Nama Kelas / Kelompok Belajar
          </label>
          <input
            type="text"
            value={defaultClassName}
            onChange={(e) => setDefaultClassName(e.target.value)}
            placeholder="Contoh: X IPS 1, XI Geografi..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-750 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 font-medium"
          />
        </div>

        {/* Player Count */}
        <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
          <label className="block text-xs font-bold text-slate-300">
            Jumlah Pemain / Tim
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setPlayerCount(cnt)}
                className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  playerCount === cnt
                    ? 'bg-sky-600 text-white border-sky-400 shadow-md'
                    : 'bg-slate-900 text-slate-400 border-slate-750 hover:text-white'
                }`}
              >
                {cnt === 1 ? '1 Solo' : `${cnt} Pemain`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Players Setup Cards */}
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
          Konfigurasi Pemain & Avatar
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: playerCount }).map((_, idx) => {
            const p = playerConfigs[idx];
            return (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-850 border border-slate-800 flex flex-col gap-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border-2 shadow-inner shrink-0"
                    style={{ backgroundColor: p.color, borderColor: '#ffffff' }}
                  >
                    {p.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Pemain #{idx + 1}
                    </span>
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) => handleUpdatePlayer(idx, 'name', e.target.value)}
                      placeholder={`Nama Siswa / Tim ${idx + 1}`}
                      className="w-full px-2.5 py-1 text-xs font-semibold bg-slate-900 border border-slate-750 rounded-lg text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                {/* Avatar icons selection */}
                <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                  {AVATAR_OPTIONS.map((av) => (
                    <button
                      key={av.icon}
                      type="button"
                      onClick={() => handleUpdatePlayer(idx, 'avatar', av.icon)}
                      title={av.label}
                      className={`p-1.5 rounded-lg text-base border transition-colors cursor-pointer ${
                        p.avatar === av.icon
                          ? 'bg-slate-700 border-sky-400'
                          : 'bg-slate-900 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      {av.icon}
                    </button>
                  ))}
                </div>

                {/* Color selection */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">Warna Pion:</span>
                  <div className="flex items-center gap-1.5">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleUpdatePlayer(idx, 'color', c)}
                        className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                          p.color === c ? 'scale-125 border-white ring-2 ring-sky-400' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Board, Difficulty & Music Quick Toggles */}
      <div className="p-4 rounded-2xl bg-slate-850/60 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        {/* Board size */}
        <div className="flex items-center gap-3">
          <Layers className="w-4 h-4 text-sky-400" />
          <div>
            <span className="text-xs font-bold text-white block">Ukuran Papan</span>
            <span className="text-[11px] text-slate-400">
              {settings.totalTiles} Petak ({settings.totalTiles === 100 ? 'Standar Penuh' : 'Sesi Cepat'})
            </span>
          </div>
        </div>

        {/* Adaptive status */}
        <div className="flex items-center gap-3">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <div>
            <span className="text-xs font-bold text-white block">Sistem Kesulitan</span>
            <span className="text-[11px] text-slate-400 capitalize">
              {settings.difficultyMode === 'adaptif'
                ? 'Adaptif Dinamis (Mudah ⇄ Sedang)'
                : `Level ${settings.difficultyMode}`}
            </span>
          </div>
        </div>

        {/* Music (BGM) Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({ ...settings, bgmEnabled: !settings.bgmEnabled })}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              settings.bgmEnabled
                ? 'bg-sky-950/70 border-sky-600/60 text-sky-300'
                : 'bg-slate-900 border-slate-750 text-slate-500'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Musik Latar: {settings.bgmEnabled ? 'Nyala' : 'Mati'}</span>
          </button>
        </div>
      </div>

      {/* Start Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleStart}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 text-slate-950 font-black text-base shadow-xl shadow-teal-950/40 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          <span>Mulai Petualangan Geografi!</span>
        </button>
      </div>
    </div>
  );
};
