import React, { useState, useEffect } from 'react';
import { Question, DifficultyLevel } from '../types';
import { TOPIC_LABELS } from '../data/geographyQuestions';
import { CheckCircle2, XCircle, Sparkles, BookOpen, Clock, Zap, ArrowRight, ShieldCheck } from 'lucide-react';
import { sound } from '../utils/audio';

interface QuestionModalProps {
  question: Question;
  playerName: string;
  playerAvatar: string;
  playerStreak: number;
  currentAdaptiveLevel: DifficultyLevel;
  tileContext?: {
    type: 'ladder' | 'snake' | 'question';
    description?: string;
  };
  timeLimitSec?: number; // 0 = unlimited
  onAnswer: (isCorrect: boolean, timeTakenSec: number) => void;
}

export const QuestionModal: React.FC<QuestionModalProps> = ({
  question,
  playerName,
  playerAvatar,
  playerStreak,
  currentAdaptiveLevel,
  tileContext,
  timeLimitSec = 0,
  onAnswer,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [timeRemaining, setTimeRemaining] = useState<number>(timeLimitSec || 0);
  const [startTime] = useState<number>(Date.now());

  const topicInfo = TOPIC_LABELS[question.topic] || {
    label: 'Geografi',
    color: 'from-blue-600 to-indigo-600',
  };

  // Timer countdown
  useEffect(() => {
    if (timeLimitSec <= 0 || hasSubmitted) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          // Time out -> automatically submit incorrect
          handleChoose(-1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLimitSec, hasSubmitted]);

  // Keyboard shortcut support (1 or A, 2 or B)
  useEffect(() => {
    if (hasSubmitted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '1' || e.key.toLowerCase() === 'a') {
        handleChoose(0);
      } else if (e.key === '2' || e.key.toLowerCase() === 'b') {
        handleChoose(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasSubmitted]);

  const handleChoose = (index: number) => {
    if (hasSubmitted) return;
    setSelectedIndex(index);
    setHasSubmitted(true);

    const isCorrect = index === question.correctIndex;
    const timeTaken = Math.max(1, Math.round((Date.now() - startTime) / 1000));

    if (isCorrect) {
      sound.playCorrect();
    } else {
      sound.playWrong();
    }
  };

  const handleContinue = () => {
    const isCorrect = selectedIndex === question.correctIndex;
    const timeTaken = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    onAnswer(isCorrect, timeTaken);
  };

  const isCorrect = selectedIndex === question.correctIndex;
  const isTimeOut = selectedIndex === -1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Top Header Banner with Player & Context */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-800 px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xl sm:text-2xl p-1.5 bg-slate-800 rounded-xl border border-slate-700 shadow-inner">
              {playerAvatar}
            </span>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Giliran Siswa</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-slate-200">{playerName}</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-xs">
                <span className="font-semibold text-sky-400">{topicInfo.label}</span>
                {playerStreak > 1 && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="flex items-center gap-1 text-amber-400 font-bold">
                      <Zap className="w-3 h-3 fill-amber-400" />
                      {playerStreak}x Combo Beruntun
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Dynamic Difficulty & Timer */}
          <div className="flex items-center gap-2">
            {timeLimitSec > 0 && !hasSubmitted && (
              <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400 text-xs font-mono font-semibold">
                <Clock className="w-3.5 h-3.5" />
                <span>{timeRemaining}s</span>
              </div>
            )}
            <div
              className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                question.level === 'sedang'
                  ? 'bg-amber-950/60 text-amber-300 border-amber-600/50'
                  : 'bg-emerald-950/60 text-emerald-300 border-emerald-600/50'
              }`}
            >
              Tingkat: {question.level === 'sedang' ? 'SEDANG (+1.5x)' : 'MUDAH'}
            </div>
          </div>
        </div>

        {/* Special Encounter Alert (Ladder or Snake context) */}
        {tileContext && tileContext.type !== 'question' && (
          <div
            className={`px-5 py-2 text-xs font-medium flex items-center gap-2 border-b ${
              tileContext.type === 'ladder'
                ? 'bg-emerald-950/40 text-emerald-300 border-emerald-900/50'
                : 'bg-rose-950/40 text-rose-300 border-rose-900/50'
            }`}
          >
            {tileContext.type === 'ladder' ? (
              <>
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong>Peluang Mendaki Tangga:</strong> Jawab benar untuk mendaki langsung & dapat bonus +50 skor!
                </span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  <strong>Tantangan Penangkal Ular:</strong> Jawab benar untuk bertahan & tidak tergelincir ke bawah!
                </span>
              </>
            )}
          </div>
        )}

        {/* Question Body */}
        <div className="p-6 flex-1 flex flex-col justify-center">
          <div className="mb-6">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-1.5 block">
              Pertanyaan Interaktif (Pilih 1 dari 2 Opsi)
            </span>
            <p className="text-base sm:text-lg font-semibold text-white leading-relaxed">
              {question.prompt}
            </p>
          </div>

          {/* 2 Multiple Choice Options (Exact Requirement: 2 opsi pilihan ganda) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {question.options.map((optionText, idx) => {
              const letter = idx === 0 ? 'A' : 'B';
              let btnClass = 'bg-slate-800/90 border-slate-700 hover:bg-slate-750 hover:border-slate-500 text-slate-200';
              let badgeClass = 'bg-slate-700 text-slate-300 border-slate-600';

              if (hasSubmitted) {
                if (idx === question.correctIndex) {
                  btnClass = 'bg-emerald-950/80 border-emerald-500 text-emerald-100 ring-2 ring-emerald-500/50';
                  badgeClass = 'bg-emerald-600 text-white border-emerald-400';
                } else if (idx === selectedIndex) {
                  btnClass = 'bg-rose-950/80 border-rose-500 text-rose-100 ring-2 ring-rose-500/40';
                  badgeClass = 'bg-rose-600 text-white border-rose-400';
                } else {
                  btnClass = 'opacity-40 bg-slate-900 border-slate-800 text-slate-500';
                  badgeClass = 'bg-slate-800 text-slate-600 border-slate-700';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={hasSubmitted}
                  onClick={() => handleChoose(idx)}
                  className={`group relative p-4 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between min-h-[90px] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-pointer disabled:cursor-default ${btnClass}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold font-mono border ${badgeClass}`}
                    >
                      {letter}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono group-hover:text-slate-400">
                      Tekan [{letter} / {idx + 1}]
                    </span>
                  </div>
                  <span className="text-sm font-medium leading-snug">
                    {optionText}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Educational Feedback Section (Appears after submission) */}
          {hasSubmitted && (
            <div
              className={`mt-6 p-4 rounded-xl border text-sm transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${
                isCorrect
                  ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-200'
                  : 'bg-rose-950/30 border-rose-600/50 text-rose-200'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="font-bold text-sm">
                    {isCorrect
                      ? 'Luar Biasa, Jawaban Benar!'
                      : isTimeOut
                      ? 'Waktu Habis! Tetap Semangat Belajar.'
                      : 'Jawaban Belum Tepat! Terus Coba.'}
                  </h4>
                  <div className="flex items-start gap-1.5 mt-2 text-xs text-slate-300 bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                    <BookOpen className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-sky-300 block mb-0.5">Penjelasan Konsep Geografi:</span>
                      <p className="leading-relaxed">{question.explanation}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={handleContinue}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-semibold text-sm shadow-lg shadow-sky-950 transition-all cursor-pointer"
                >
                  <span>Lanjutkan Petualangan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
