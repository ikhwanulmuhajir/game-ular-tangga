import React, { useState } from 'react';
import { Question, GameSettings, DifficultyLevel, DifficultyMode, QuestionTopic } from '../types';
import { TOPIC_LABELS } from '../data/geographyQuestions';
import {
  Sliders,
  BookOpen,
  PlusCircle,
  Download,
  Upload,
  Trash2,
  CheckCircle,
  HelpCircle,
  X,
  Sparkles,
  Layers,
  Clock,
  Music,
  Volume2,
} from 'lucide-react';

interface TeacherPanelProps {
  questions: Question[];
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onAddQuestion: (q: Question) => void;
  onDeleteQuestion: (id: string) => void;
  onResetQuestions: () => void;
  onClose: () => void;
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({
  questions,
  settings,
  onUpdateSettings,
  onAddQuestion,
  onDeleteQuestion,
  onResetQuestions,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'settings' | 'bank' | 'add'>('settings');

  // Filter state for Question Bank
  const [bankSearch, setBankSearch] = useState('');
  const [bankTopic, setBankTopic] = useState<string>('all');
  const [bankLevel, setBankLevel] = useState<string>('all');

  // Add Question Form State
  const [newTopic, setNewTopic] = useState<QuestionTopic>('litosfer');
  const [newLevel, setNewLevel] = useState<DifficultyLevel>('mudah');
  const [newPrompt, setNewPrompt] = useState('');
  const [newOptionA, setNewOptionA] = useState('');
  const [newOptionB, setNewOptionB] = useState('');
  const [newCorrectIndex, setNewCorrectIndex] = useState<0 | 1>(0);
  const [newExplanation, setNewExplanation] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Handle new question submission
  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!newPrompt.trim() || !newOptionA.trim() || !newOptionB.trim() || !newExplanation.trim()) {
      setFormError('Mohon lengkapi semua kolom pertanyaan, opsi pilihan A & B, dan penjelasan edukatif.');
      return;
    }

    const created: Question = {
      id: `custom-${Date.now()}`,
      topic: newTopic,
      level: newLevel,
      prompt: newPrompt.trim(),
      options: [newOptionA.trim(), newOptionB.trim()],
      correctIndex: newCorrectIndex,
      explanation: newExplanation.trim(),
      isCustom: true,
    };

    onAddQuestion(created);
    setFormSuccess('Soal baru berhasil ditambahkan ke Bank Soal Geografi!');

    // Reset inputs
    setNewPrompt('');
    setNewOptionA('');
    setNewOptionB('');
    setNewExplanation('');
  };

  // Export questions to JSON file
  const handleExportJSON = () => {
    const dataStr = JSON.stringify(questions, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bank_soal_geotangga_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Filtered list of questions
  const filteredQuestions = questions.filter((q) => {
    const matchSearch =
      q.prompt.toLowerCase().includes(bankSearch.toLowerCase()) ||
      q.explanation.toLowerCase().includes(bankSearch.toLowerCase());
    const matchTopic = bankTopic === 'all' || q.topic === bankTopic;
    const matchLevel = bankLevel === 'all' || q.level === bankLevel;
    return matchSearch && matchTopic && matchLevel;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-500/10 border border-sky-500/30 rounded-xl text-sky-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Panel Guru Geografi
                <span className="text-[10px] bg-sky-500/20 text-sky-300 font-mono px-2 py-0.5 rounded border border-sky-500/30">
                  Mode Pendidik
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Kelola bank soal kurikulum, adaptasi kesulitan, dan konfigurasi papan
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

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-850/60 px-5 gap-2 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 cursor-pointer ${
              activeTab === 'settings'
                ? 'border-sky-500 text-sky-400 bg-slate-800'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Pengaturan & Kesulitan Adaptif
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bank')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 cursor-pointer ${
              activeTab === 'bank'
                ? 'border-sky-500 text-sky-400 bg-slate-800'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Bank Soal ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('add')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 cursor-pointer ${
              activeTab === 'add'
                ? 'border-sky-500 text-sky-400 bg-slate-800'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            + Tambah Soal Baru
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* TAB 1: SETTINGS & ADAPTIVE DIFFICULTY */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Dynamic Difficulty Mode Selection */}
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <h4 className="text-sm font-bold text-white">
                    Sistem Penyesuaian Tingkat Kesulitan
                  </h4>
                </div>
                <p className="text-xs text-slate-400">
                  Pilih bagaimana sistem menyajikan tingkat soal Geografi (Mudah vs Sedang) kepada siswa:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, difficultyMode: 'adaptif' })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.difficultyMode === 'adaptif'
                        ? 'bg-amber-950/40 border-amber-500 text-white shadow-sm ring-1 ring-amber-500/50'
                        : 'bg-slate-900 border-slate-750 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-amber-400">Adaptif Dinamis</span>
                      {settings.difficultyMode === 'adaptif' && (
                        <CheckCircle className="w-4 h-4 text-amber-400" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Sistem otomatis menaikkan ke level Sedang saat siswa menjawab benar 2x berturut-turut (+1.5x bonus poin).
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, difficultyMode: 'mudah' })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.difficultyMode === 'mudah'
                        ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/50'
                        : 'bg-slate-900 border-slate-750 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-emerald-400">Fokus Mudah</span>
                      {settings.difficultyMode === 'mudah' && (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Konsep pengenalan dasar & terminologi geografi. Cocok untuk sesi apersepsi awal kelas atau remedial.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, difficultyMode: 'sedang' })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.difficultyMode === 'sedang'
                        ? 'bg-sky-950/40 border-sky-500 text-white shadow-sm ring-1 ring-sky-500/50'
                        : 'bg-slate-900 border-slate-750 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-sky-400">Fokus Sedang</span>
                      {settings.difficultyMode === 'sedang' && (
                        <CheckCircle className="w-4 h-4 text-sky-400" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Analisis sebab-akibat, studi kasus bentang alam & fenomena geosfer. Cocok untuk pengayaan siswa.
                    </p>
                  </button>
                </div>
              </div>

              {/* Board Size / Session Length */}
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-sky-400" />
                  <h4 className="text-sm font-bold text-white">
                    Format Ukuran Papan & Durasi Jam Pelajaran
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, totalTiles: 100 })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.totalTiles === 100
                        ? 'bg-sky-950/40 border-sky-500 text-white ring-1 ring-sky-500/50'
                        : 'bg-slate-900 border-slate-750 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-sky-300">100 Petak (Standar Penuh)</span>
                      {settings.totalTiles === 100 && (
                        <CheckCircle className="w-4 h-4 text-sky-400" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Petualangan komprehensif (30–45 menit). Banyak rintangan ular dan tangga ekspedisi geografi nusantara.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, totalTiles: 50 })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.totalTiles === 50
                        ? 'bg-sky-950/40 border-sky-500 text-white ring-1 ring-sky-500/50'
                        : 'bg-slate-900 border-slate-750 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-sky-300">50 Petak (Sesi Cepat Kelas)</span>
                      {settings.totalTiles === 50 && (
                        <CheckCircle className="w-4 h-4 text-sky-400" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Ideal untuk 1 jam pelajaran atau kuis kilat akhir materi (10–15 menit).
                    </p>
                  </button>
                </div>
              </div>

              {/* Time Limit Setting */}
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-sm font-bold text-white">
                    Batas Waktu Menjawab Soal
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { val: 0, label: 'Tanpa Batas Waktu' },
                    { val: 30, label: '30 Detik (Santai)' },
                    { val: 20, label: '20 Detik (Standar)' },
                    { val: 15, label: '15 Detik (Cepat & Menantang)' },
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, timeLimitPerQuestion: item.val })}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        settings.timeLimitPerQuestion === item.val
                          ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300'
                          : 'bg-slate-900 border-slate-750 text-slate-400 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Music & Audio Settings */}
              <div className="p-4 rounded-xl bg-slate-850 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-sky-400" />
                  <h4 className="text-sm font-bold text-white">
                    Musik Latar (BGM) & Efek Suara
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* BGM Toggle */}
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-750 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-white block">Musik Latar Ekspedisi</span>
                      <span className="text-[10px] text-slate-400">Melodi petualangan bernuansa marimba & ceria</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, bgmEnabled: !settings.bgmEnabled })}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        settings.bgmEnabled
                          ? 'bg-sky-950 text-sky-300 border-sky-600'
                          : 'bg-slate-800 text-slate-500 border-slate-700'
                      }`}
                    >
                      {settings.bgmEnabled ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>

                  {/* Volume Slider */}
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-750 flex flex-col justify-between gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">Volume Musik Latar</span>
                      <span className="text-[10px] font-mono text-sky-400">{Math.round(settings.bgmVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.bgmVolume}
                      onChange={(e) => onUpdateSettings({ ...settings, bgmVolume: parseFloat(e.target.value) })}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: QUESTION BANK */}
          {activeTab === 'bank' && (
            <div className="space-y-4">
              {/* Search & Topic Filters */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-850 p-3 rounded-xl border border-slate-800">
                <input
                  type="text"
                  placeholder="Cari materi pertanyaan..."
                  value={bankSearch}
                  onChange={(e) => setBankSearch(e.target.value)}
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-750 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />

                <select
                  value={bankTopic}
                  onChange={(e) => setBankTopic(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-750 text-xs text-slate-200"
                >
                  <option value="all">Semua Topik</option>
                  <option value="litosfer">Litosfer & Batuan</option>
                  <option value="atmosfer">Atmosfer & Iklim</option>
                  <option value="hidrosfer">Hidrosfer & Laut</option>
                  <option value="biosfer">Biosfer & Flora-Fauna</option>
                  <option value="indonesia">Geografi Nusantara</option>
                  <option value="peta_sig">Peta & SIG</option>
                  <option value="umum">Kependudukan & Prinsip</option>
                </select>

                <select
                  value={bankLevel}
                  onChange={(e) => setBankLevel(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-750 text-xs text-slate-200"
                >
                  <option value="all">Semua Tingkat</option>
                  <option value="mudah">Level Mudah</option>
                  <option value="sedang">Level Sedang</option>
                </select>

                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="px-3 py-1.5 rounded-lg bg-sky-950/80 hover:bg-sky-900 text-sky-300 border border-sky-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Unduh Bank Soal Format JSON"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Ekspor JSON</span>
                </button>
              </div>

              {/* Questions List */}
              <div className="space-y-3">
                {filteredQuestions.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    className="p-3.5 rounded-xl bg-slate-850/80 border border-slate-800 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                            q.level === 'sedang'
                              ? 'bg-amber-950/60 text-amber-300 border-amber-600/40'
                              : 'bg-emerald-950/60 text-emerald-300 border-emerald-600/40'
                          }`}
                        >
                          {q.level}
                        </span>
                        <span className="text-xs font-semibold text-sky-400">
                          {TOPIC_LABELS[q.topic]?.label || q.topic}
                        </span>
                        {q.isCustom && (
                          <span className="text-[10px] text-purple-400 bg-purple-950/50 px-1.5 py-0.5 rounded border border-purple-800">
                            Soal Buatan Guru
                          </span>
                        )}
                      </div>

                      {q.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteQuestion(q.id)}
                          className="p-1 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded transition-colors cursor-pointer"
                          title="Hapus Soal"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs font-semibold text-slate-100">{q.prompt}</p>

                    {/* 2 Options */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div
                        className={`p-2 rounded-lg border ${
                          q.correctIndex === 0
                            ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-300 font-semibold'
                            : 'bg-slate-900 border-slate-750 text-slate-400'
                        }`}
                      >
                        <span className="font-mono text-[10px] mr-1.5">[A]</span>
                        {q.options[0]}
                        {q.correctIndex === 0 && ' ✓ (Kunci)'}
                      </div>

                      <div
                        className={`p-2 rounded-lg border ${
                          q.correctIndex === 1
                            ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-300 font-semibold'
                            : 'bg-slate-900 border-slate-750 text-slate-400'
                        }`}
                      >
                        <span className="font-mono text-[10px] mr-1.5">[B]</span>
                        {q.options[1]}
                        {q.correctIndex === 1 && ' ✓ (Kunci)'}
                      </div>
                    </div>

                    {/* Pedagogical Explanation */}
                    <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                      <span className="text-sky-300 font-medium">Penjelasan: </span>
                      {q.explanation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: ADD NEW QUESTION */}
          {activeTab === 'add' && (
            <form onSubmit={handleSaveQuestion} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-200 text-xs">
                  {formSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Topik Materi Geografi
                  </label>
                  <select
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value as QuestionTopic)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-850 border border-slate-700 text-xs text-white"
                  >
                    <option value="litosfer">Litosfer & Bentang Alam</option>
                    <option value="atmosfer">Atmosfer, Cuaca & Iklim</option>
                    <option value="hidrosfer">Hidrosfer & Laut</option>
                    <option value="biosfer">Biosfer & Flora-Fauna</option>
                    <option value="indonesia">Geografi Nusantara & ALKI</option>
                    <option value="peta_sig">Peta, Skala & SIG</option>
                    <option value="umum">Dinamika Kependudukan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Tingkat Kesulitan Soal
                  </label>
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value as DifficultyLevel)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-850 border border-slate-700 text-xs text-white"
                  >
                    <option value="mudah">Level Mudah (Pemahaman Dasar / Terminologi)</option>
                    <option value="sedang">Level Sedang (Analisis Sebab-Akibat / Proses)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Isi Pertanyaan Geografi
                </label>
                <textarea
                  rows={3}
                  placeholder="Contoh: Pegunungan lipatan di Sumatera terbentuk akibat tumbukan antara lempeng..."
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-850 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-300">
                      Opsi Pilihan A
                    </label>
                    <label className="text-xs flex items-center gap-1 text-slate-400 cursor-pointer">
                      <input
                        type="radio"
                        name="correctOpt"
                        checked={newCorrectIndex === 0}
                        onChange={() => setNewCorrectIndex(0)}
                      />
                      <span>Jadikan Kunci Benar</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Teks opsi A..."
                    value={newOptionA}
                    onChange={(e) => setNewOptionA(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-850 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-300">
                      Opsi Pilihan B
                    </label>
                    <label className="text-xs flex items-center gap-1 text-slate-400 cursor-pointer">
                      <input
                        type="radio"
                        name="correctOpt"
                        checked={newCorrectIndex === 1}
                        onChange={() => setNewCorrectIndex(1)}
                      />
                      <span>Jadikan Kunci Benar</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Teks opsi B..."
                    value={newOptionB}
                    onChange={(e) => setNewOptionB(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-850 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Penjelasan Edukatif (Muncul setelah siswa menjawab)
                </label>
                <textarea
                  rows={2}
                  placeholder="Jelaskan alasan ilmiah mengapa kunci tersebut benar agar siswa langsung paham..."
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-850 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-semibold text-xs shadow-lg shadow-sky-950 transition-all cursor-pointer flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Simpan ke Bank Soal</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
