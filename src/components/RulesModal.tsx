import React from 'react';
import { X, Compass, HelpCircle, Trophy, ArrowUpRight, ArrowDownRight, Sparkles, Zap } from 'lucide-react';

interface RulesModalProps {
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[85vh] bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-500/10 border border-sky-500/30 rounded-xl text-sky-400">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Panduan & Aturan Permainan GeoTangga
              </h3>
              <p className="text-xs text-slate-400">
                Cara bermain, sistem penilaian, dan mekanisme kesulitan adaptif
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs text-slate-300">
          <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-2 text-sm">
              <Compass className="w-4 h-4 text-sky-400" />
              1. Cara Bermain & Tujuan
            </h4>
            <p className="leading-relaxed">
              Pemain melempar dadu (angka 1–6) secara bergiliran untuk menggerakkan pion dari petak 1 menuju petak akhir (Puncak Geografi). Pemain pertama yang mencapai garis akhir adalah pemenang pertandingan!
            </p>
            <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-600/30 text-[11px] text-amber-200 leading-relaxed">
              <strong>Aturan Tepat Finish:</strong> Untuk mencapai petak 100 (finish), pemain wajib memperoleh angka dadu yang <strong>tepat sesuai</strong> sisa langkah yang dibutuhkan (misal di petak 99 wajib angka 1). Jika angka dadu melebihi finish, pion <strong>tidak melangkah</strong> kecuali mendapat <strong>angka 6</strong> yang memberikan giliran kocok bonus ekstra!
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-2 text-sm">
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              2. Soal Interaktif (2 Opsi Pilihan Ganda)
            </h4>
            <p className="leading-relaxed">
              Saat pion mendarat di <strong>Kotak Soal</strong> bertanda kompas, tangga, atau kepala ular, jendela kuis geografi akan muncul dengan <strong>2 opsi pilihan jawaban (A dan B)</strong>. Jawaban benar menghasilkan poin dan penjelasan edukasi langsung untuk memperdalam pemahaman konsep siswa.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-2 text-sm">
              <Sparkles className="w-4 h-4 text-amber-400" />
              3. Sistem Kesulitan Adaptif Dinamis
            </h4>
            <ul className="list-disc list-inside space-y-1.5 leading-relaxed text-slate-300 pl-1">
              <li>
                <strong>Level Mudah:</strong> Menguji istilah dasar, letak geografis, koordinat, dan fenomena umum (100 Poin).
              </li>
              <li>
                <strong>Level Sedang:</strong> Menguji analisis sebab-akibat, keterkaitan bentang alam, dan konsep spasial (180 Poin + 1.5x pengali).
              </li>
              <li>
                <strong>Sistem Adaptif Dinamis:</strong> Jika siswa menjawab benar 2 kali berturut-turut, sistem otomatis menaikkan tingkat soal ke Level Sedang. Jika siswa menjawab salah, tingkat kesulitan dikembalikan ke Mudah untuk pemantapan pemahaman.
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-2 text-sm">
              <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              4. Tangga & Ular Geografi
            </h4>
            <div className="space-y-1.5 leading-relaxed">
              <p>
                <strong>Tangga Geografi (Mendaki):</strong> Saat mendarat di pangkal tangga, jawab soal dengan benar untuk langsung melesat ke puncak tangga (+Bonus 50 Poin).
              </p>
              <p>
                <strong>Ular Geografi (Tergelincir):</strong> Jika mendarat di kepala ular, jawab soal dengan benar untuk menjadi "Penangkal Ular" dan bertahan tanpa meluncur ke bawah!
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-2 text-sm">
              <Trophy className="w-4 h-4 text-yellow-400" />
              5. Papan Peringkat & Skor
            </h4>
            <p className="leading-relaxed">
              Setiap jawaban benar, combo beruntun (<Zap className="w-3 h-3 inline text-amber-400" />), dan kecepatan menjawab akan diakumulasikan ke papan peringkat. Guru dapat mengekspor rekapitulasi nilai kelas dalam format <strong>CSV</strong> untuk buku nilai!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
