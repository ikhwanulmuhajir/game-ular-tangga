import React from 'react';
import {
  ArrowLeft,
  Scale,
  ExternalLink,
  CheckCircle2,
  GitBranch,
  Share2,
  Code2,
  ShieldAlert,
  Play,
} from 'lucide-react';

interface LicensePageProps {
  onBack: () => void;
}

const LICENSE_POINTS = [
  {
    icon: Play,
    title: 'Kebebasan Menggunakan',
    description:
      'Aplikasi ini bebas dijalankan untuk keperluan pembelajaran di kelas, belajar mandiri, maupun kebutuhan lainnya tanpa biaya lisensi.',
    accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  },
  {
    icon: Code2,
    title: 'Kebebasan Mempelajari',
    description:
      'Kode sumber dapat dibuka, dipelajari, dan dianalisis untuk memahami cara kerja permainan, papan adaptif, serta bank soal geografi.',
    accent: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
  },
  {
    icon: GitBranch,
    title: 'Kebebasan Mengubah',
    description:
      'Anda dapat memodifikasi fitur, tampilan, atau materi soal sesuai kebutuhan kurikulum sekolah dengan tetap mencantumkan atribusi pembuat.',
    accent: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  },
  {
    icon: Share2,
    title: 'Kebebasan Membagikan',
    description:
      'Salinan asli maupun versi modifikasi boleh dibagikan kembali kepada sesama pendidik, siswa, atau komunitas pendidikan.',
    accent: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
  },
];

export const LicensePage: React.FC<LicensePageProps> = ({ onBack }) => {
  return (
    <div className="w-full max-w-3xl mx-auto py-4 space-y-5">
      {/* Back navigation */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-sky-400" />
          <span>Kembali ke Halaman Utama</span>
        </button>
      </div>

      {/* Main Card */}
      <article className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="p-5 sm:p-7 border-b border-slate-800 bg-slate-900/90 space-y-3">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 shrink-0">
              <Scale className="w-6 h-6" />
            </div>
            <div className="space-y-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Lisensi Perangkat Lunak
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                GeoTangga SMAN 2 Seulimeum ·{' '}
                <span className="text-sky-400 font-semibold">
                  GNU General Public License v3.0 (GPL-3.0)
                </span>
              </p>
            </div>
          </div>
        </header>

        {/* Body */}
        <div className="p-5 sm:p-7 space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed">
          {/* Copyright Attribution */}
          <section className="p-4 sm:p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
            <h2 className="text-sm font-bold text-white">Pemberitahuan Hak Cipta</h2>
            <p className="text-slate-300">
              © 2026{' '}
              <a
                href="https://github.com/ikhwanulmuhajir/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-400 hover:text-sky-300 underline decoration-sky-400/50 underline-offset-4 transition-colors"
              >
                Ikhwanul Muhajir
              </a>
              . GeoTangga SMAN 2 Seulimeum adalah perangkat lunak bebas yang dirilis di bawah
              ketentuan <strong className="text-white">GNU General Public License versi 3</strong>{' '}
              (atau versi lebih baru sesuai pilihan Anda) sebagaimana diterbitkan oleh Free
              Software Foundation.
            </p>
          </section>

          {/* Four Freedoms Summary */}
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Ringkasan Hak Pengguna
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LICENSE_POINTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`p-1.5 rounded-lg border shrink-0 ${item.accent}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Copyleft & Obligations */}
          <section className="p-4 sm:p-5 rounded-2xl bg-emerald-950/25 border border-emerald-800/40 space-y-2.5">
            <h2 className="text-sm font-bold text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Kewajiban Utama (Prinsip Copyleft)</span>
            </h2>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300 list-disc list-inside">
              <li>
                Setiap karya turunan atau versi modifikasi yang didistribusikan wajib tetap
                menggunakan lisensi <strong className="text-white">GNU GPL v3</strong>.
              </li>
              <li>
                Kode sumber lengkap dari versi yang didistribusikan harus tetap tersedia dan dapat
                diakses oleh penerima.
              </li>
              <li>
                Pemberitahuan hak cipta asli serta catatan perubahan yang dibuat harus tetap
                disertakan.
              </li>
            </ul>
          </section>

          {/* Disclaimer */}
          <section className="p-4 sm:p-5 rounded-2xl bg-amber-950/25 border border-amber-700/40 space-y-2">
            <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Penafian Jaminan</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Aplikasi ini disediakan dalam kondisi sebagaimana adanya dengan harapan bermanfaat
              sebagai media belajar geografi, namun tanpa jaminan apa pun baik tersurat maupun
              tersirat, termasuk jaminan kelayakan pakai untuk tujuan tertentu.
            </p>
          </section>

          {/* Official Full Text Links */}
          <section className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Halaman ini menyajikan ringkasan dalam bahasa Indonesia. Ketentuan yang mengikat
              secara hukum terdapat pada naskah resmi GNU GPL v3.
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="https://www.gnu.org/licenses/gpl-3.0.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
              >
                <span>Naskah Resmi GPL v3</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.gnu.org/licenses/gpl-3.0.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white text-xs font-semibold transition-colors"
              >
                <span>Teks Polos (.txt)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </section>
        </div>
      </article>
    </div>
  );
};
