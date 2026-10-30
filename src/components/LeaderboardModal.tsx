import React, { useState } from 'react';
import { LeaderboardEntry } from '../types';
import { Trophy, Medal, Download, Trash2, Search, X, Filter } from 'lucide-react';

interface LeaderboardModalProps {
  entries: LeaderboardEntry[];
  onClose: () => void;
  onClear: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  entries,
  onClose,
  onClear,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('all');

  // Extract unique classes
  const classes = Array.from(new Set(entries.map((e) => e.playerClass))).filter(Boolean);

  // Filter entries
  const filtered = entries
    .filter((e) => {
      const matchSearch =
        e.playerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.playerClass.toLowerCase().includes(searchQuery.toLowerCase());
      const matchClass = selectedClass === 'all' || e.playerClass === selectedClass;
      return matchSearch && matchClass;
    })
    .sort((a, b) => b.score - a.score);

  // Export to CSV
  const handleExportCSV = () => {
    if (filtered.length === 0) return;
    const headers = ['Peringkat', 'Nama Siswa', 'Kelas', 'Skor Akhir', 'Benar/Total', 'Akurasi (%)', 'Putaran', 'Mode Kesulitan', 'Tanggal', 'Gelar'];
    const rows = filtered.map((e, idx) => [
      idx + 1,
      `"${e.playerName}"`,
      `"${e.playerClass}"`,
      e.score,
      `"${e.correctAnswers}/${e.totalAnswered}"`,
      `${e.accuracy}%`,
      e.turns,
      e.difficultyMode,
      `"${e.date}"`,
      `"${e.rankTitle}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rekap_nilai_geotangga_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[85vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Papan Peringkat Siswa
              </h3>
              <p className="text-xs text-slate-400">
                Apresiasi prestasi kompetisi sehat geografi kelas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters & Actions Bar */}
        <div className="p-4 border-b border-slate-800 bg-slate-850/50 flex flex-wrap items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama siswa atau kelas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-750 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Class Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-750 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="all">Semua Kelas</option>
              {classes.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          {/* Export & Reset */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Unduh Rekap Nilai Format CSV untuk Buku Nilai Guru"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm('Apakah Bapak/Ibu Guru yakin ingin mengosongkan riwayat papan peringkat?')) {
                  onClear();
                }
              }}
              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/40 border border-rose-900/40 hover:border-rose-800 transition-colors cursor-pointer"
              title="Reset Papan Peringkat"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              Belum ada data nilai tersimpan. Selesaikan permainan untuk masuk ke papan peringkat!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 px-3">No</th>
                    <th className="py-2.5 px-3">Nama Siswa</th>
                    <th className="py-2.5 px-3">Kelas</th>
                    <th className="py-2.5 px-3 text-right">Skor</th>
                    <th className="py-2.5 px-3 text-center">Akurasi</th>
                    <th className="py-2.5 px-3 text-center">Putaran</th>
                    <th className="py-2.5 px-3">Gelar Geografi</th>
                    <th className="py-2.5 px-3 text-right">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filtered.map((entry, index) => {
                    const isTop1 = index === 0;
                    const isTop2 = index === 1;
                    const isTop3 = index === 2;

                    return (
                      <tr
                        key={entry.id || index}
                        className={`hover:bg-slate-850/50 transition-colors ${
                          isTop1 ? 'bg-amber-950/20' : ''
                        }`}
                      >
                        <td className="py-3 px-3">
                          {isTop1 ? (
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-black text-xs shadow">
                              1
                            </span>
                          ) : isTop2 ? (
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-300 text-slate-950 font-black text-xs shadow">
                              2
                            </span>
                          ) : isTop3 ? (
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-700 text-amber-100 font-black text-xs shadow">
                              3
                            </span>
                          ) : (
                            <span className="text-slate-500 font-mono pl-2">
                              {index + 1}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-semibold text-white">
                          {entry.playerName}
                        </td>
                        <td className="py-3 px-3 text-slate-300">
                          {entry.playerClass}
                        </td>
                        <td className="py-3 px-3 text-right font-black font-mono text-amber-400 text-sm">
                          {entry.score.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="font-mono text-emerald-400 font-bold">
                            {entry.accuracy}%
                          </span>
                          <span className="text-[10px] text-slate-500 block">
                            ({entry.correctAnswers}/{entry.totalAnswered})
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-slate-300">
                          {entry.turns}
                        </td>
                        <td className="py-3 px-3">
                          <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-300 font-medium">
                            {entry.rankTitle}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right text-slate-500 text-[11px] whitespace-nowrap">
                          {entry.date}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
