import React, { useState, useEffect, useRef } from 'react';
import {
  Player,
  GameSettings,
  Question,
  DifficultyLevel,
  LeaderboardEntry,
  BoardConfig,
} from './types';
import { INITIAL_GEOGRAPHY_QUESTIONS } from './data/geographyQuestions';
import { INITIAL_LEADERBOARD } from './data/initialLeaderboard';
import { BOARD_100_CONFIG, BOARD_50_CONFIG } from './utils/boardConfig';
import {
  AdaptiveState,
  INITIAL_ADAPTIVE_STATE,
  getNextAdaptiveLevel,
  calculateQuestionScore,
  pickQuestion,
} from './utils/adaptiveDifficulty';
import { sound } from './utils/audio';

import { Board } from './components/Board';
import { DiceRoller } from './components/DiceRoller';
import { Scoreboard } from './components/Scoreboard';
import { QuestionModal } from './components/QuestionModal';
import { TeacherPanel } from './components/TeacherPanel';
import { LeaderboardModal } from './components/LeaderboardModal';
import { RulesModal } from './components/RulesModal';
import { GameOverModal, calculateGeographyTitle } from './components/GameOverModal';
import { SetupScreen } from './components/SetupScreen';
import { PlayerRollWing } from './components/PlayerRollWing';
import { LicensePage } from './components/LicensePage';

export default function App() {
  // Game Settings
  const [settings, setSettings] = useState<GameSettings>(() => {
    const DEFAULT_SETTINGS: GameSettings = {
      totalTiles: 100,
      difficultyMode: 'adaptif',
      questionTrigger: 'special_tiles',
      soundEnabled: true,
      bgmEnabled: true,
      bgmVolume: 0.35,
      timeLimitPerQuestion: 0,
    };

    const saved = localStorage.getItem('geotangga_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          bgmVolume:
            typeof parsed.bgmVolume === 'number' && Number.isFinite(parsed.bgmVolume)
              ? parsed.bgmVolume
              : 0.35,
          bgmEnabled:
            typeof parsed.bgmEnabled === 'boolean' ? parsed.bgmEnabled : true,
        };
      } catch (e) {
        // fallback
      }
    }
    return DEFAULT_SETTINGS;
  });

  // Questions State (Standard + Custom)
  const [questions, setQuestions] = useState<Question[]>(() => {
    const saved = localStorage.getItem('geotangga_questions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_GEOGRAPHY_QUESTIONS;
  });

  // Leaderboard State
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const saved = localStorage.getItem('geotangga_leaderboard');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_LEADERBOARD;
  });

  // Game Play State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [activePlayerIndex, setActivePlayerIndex] = useState<number>(0);
  const [turnCount, setTurnCount] = useState<number>(1);
  const [isMovingPawn, setIsMovingPawn] = useState<boolean>(false);
  const [lastDiceRoll, setLastDiceRoll] = useState<number | null>(null);

  // Turn Notification Banner (e.g. roll exceeded finish, roll 6 bonus)
  const [turnNotification, setTurnNotification] = useState<{
    type: 'warning' | 'bonus';
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (turnNotification) {
      const timer = setTimeout(() => {
        setTurnNotification(null);
      }, 4200);
      return () => clearTimeout(timer);
    }
  }, [turnNotification]);

  // Dynamic Adaptive System State
  const [adaptiveState, setAdaptiveState] = useState<AdaptiveState>(INITIAL_ADAPTIVE_STATE);

  // Modals & Panels State
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [currentQuestionContext, setCurrentQuestionContext] = useState<{
    type: 'ladder' | 'snake' | 'question';
    description?: string;
    pendingLadderEnd?: number;
    pendingSnakeEnd?: number;
  } | null>(null);

  const [showTeacherPanel, setShowTeacherPanel] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [showLicensePage, setShowLicensePage] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.hash === '#lisensi'
  );
  const [winner, setWinner] = useState<Player | null>(null);

  useEffect(() => {
    const syncLicenseHash = () => {
      setShowLicensePage(window.location.hash === '#lisensi');
    };
    window.addEventListener('hashchange', syncLicenseHash);
    return () => window.removeEventListener('hashchange', syncLicenseHash);
  }, []);

  const handleOpenLicense = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.location.hash = 'lisensi';
    setShowLicensePage(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseLicense = () => {
    if (window.location.hash === '#lisensi') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setShowLicensePage(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Set of asked question IDs in this match to avoid repeat questions
  const [usedQuestionIds, setUsedQuestionIds] = useState<Set<string>>(new Set());

  // Active Board Config
  const activeBoardConfig: BoardConfig =
    settings.totalTiles === 50 ? BOARD_50_CONFIG : BOARD_100_CONFIG;

  // Persist settings & sync sound engine
  useEffect(() => {
    localStorage.setItem('geotangga_settings', JSON.stringify(settings));
    sound.enabled = settings.soundEnabled;
    sound.bgmEnabled = settings.bgmEnabled;
    sound.setBGMVolume(settings.bgmVolume);

    if (isPlaying && settings.bgmEnabled && !sound.isBGMActive()) {
      sound.startBGM();
    } else if (!settings.bgmEnabled && sound.isBGMActive()) {
      sound.stopBGM();
    }
  }, [settings, isPlaying]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      sound.stopBGM();
    };
  }, []);

  // Persist questions
  useEffect(() => {
    localStorage.setItem('geotangga_questions', JSON.stringify(questions));
  }, [questions]);

  // Persist leaderboard
  useEffect(() => {
    localStorage.setItem('geotangga_leaderboard', JSON.stringify(leaderboard));
  }, [leaderboard]);

  // Start new match
  const handleStartGame = (newPlayers: Player[]) => {
    setPlayers(newPlayers);
    setActivePlayerIndex(0);
    setTurnCount(1);
    setWinner(null);
    setLastDiceRoll(null);
    setUsedQuestionIds(new Set());
    setAdaptiveState(INITIAL_ADAPTIVE_STATE);
    setIsPlaying(true);
  };

  // Toggle Sound Effects (SFX)
  const handleToggleSound = () => {
    setSettings((prev) => {
      const nextVal = !prev.soundEnabled;
      sound.enabled = nextVal;
      return { ...prev, soundEnabled: nextVal };
    });
  };

  // Toggle Background Music (BGM)
  const handleToggleBgm = () => {
    setSettings((prev) => {
      const nextVal = !prev.bgmEnabled;
      sound.bgmEnabled = nextVal;
      if (nextVal) {
        sound.startBGM();
      } else {
        sound.stopBGM();
      }
      return { ...prev, bgmEnabled: nextVal };
    });
  };

  const handleChangeBgmVolume = (vol: number) => {
    setSettings((prev) => {
      sound.setBGMVolume(vol);
      return { ...prev, bgmVolume: vol };
    });
  };

  // Animate pawn step-by-step
  const animatePawnMovement = async (
    playerIdx: number,
    from: number,
    to: number,
    onFinish: (finalPos: number) => void
  ) => {
    if (from === to) {
      onFinish(to);
      return;
    }

    setIsMovingPawn(true);

    const stepDirection = to > from ? 1 : -1;
    let curr = from;

    const distance = Math.abs(to - from);
    const intervalMs = distance > 12 ? 110 : distance > 6 ? 140 : 180;

    const stepInterval = setInterval(() => {
      curr += stepDirection;
      sound.playStep();

      setPlayers((prev) => {
        const copy = [...prev];
        if (copy[playerIdx]) {
          copy[playerIdx] = { ...copy[playerIdx], position: curr };
        }
        return copy;
      });

      if (curr === to) {
        clearInterval(stepInterval);
        setIsMovingPawn(false);
        onFinish(curr);
      }
    }, intervalMs);
  };

  const [isDiceRolling, setIsDiceRolling] = useState<boolean>(false);
  const [diceDisplayValue, setDiceDisplayValue] = useState<number>(1);

  // Process movement according to exact finish rule:
  // - To reach finish (e.g. 100), player must roll the EXACT number required.
  // - If roll exceeds finish: player does not move.
  // - If roll exceeds finish but is a 6: player does not move, but gets a bonus roll!
  const executeRollMovement = (diceValue: number) => {
    const player = players[activePlayerIndex];
    if (!player) return;

    const finishTile = settings.totalTiles;
    const needed = finishTile - player.position;

    // Check if roll exceeds what is needed to reach finish
    if (player.position + diceValue > finishTile) {
      if (diceValue === 6) {
        sound.playBonus();
        setTurnNotification({
          type: 'bonus',
          title: 'Angka 6 — Giliran Ekstra!',
          message: `${player.name} di petak ${player.position} butuh angka ${needed} untuk finish. Tidak melangkah, tetapi dapat kocok lagi karena mendapat angka 6!`,
        });
        advanceTurn(true);
      } else {
        sound.playBounce();
        setTurnNotification({
          type: 'warning',
          title: 'Angka Dadu Melebihi Finish!',
          message: `${player.name} di petak ${player.position} butuh angka tepat ${needed} untuk finish. Angka ${diceValue} tidak sesuai, pemain tidak bergerak.`,
        });
        advanceTurn(false);
      }
      return;
    }

    // Valid roll: clear any previous notification and move pawn
    setTurnNotification(null);
    const targetTile = player.position + diceValue;
    animatePawnMovement(activePlayerIndex, player.position, targetTile, (landedTile) => {
      handleTileLanding(landedTile, diceValue);
    });
  };

  // Handle Dice Roll triggered by either Left or Right player button
  const handleRollDice = (directValue?: number) => {
    if (isMovingPawn || currentQuestion || isDiceRolling || winner) return;

    if (directValue && directValue >= 1 && directValue <= 6) {
      setLastDiceRoll(directValue);
      setDiceDisplayValue(directValue);
      executeRollMovement(directValue);
      return;
    }

    // Trigger full rolling sequence with sound and dice shuffling
    setIsDiceRolling(true);
    sound.playDiceRoll();

    let count = 0;
    const interval = setInterval(() => {
      setDiceDisplayValue(Math.floor(Math.random() * 6) + 1);
      count++;
      if (count > 8) {
        clearInterval(interval);
        const finalValue = Math.floor(Math.random() * 6) + 1;
        setDiceDisplayValue(finalValue);
        setLastDiceRoll(finalValue);
        setIsDiceRolling(false);
        executeRollMovement(finalValue);
      }
    }, 60);
  };

  // Handle Tile Landing Logic
  const handleTileLanding = (tileNum: number, diceValue: number) => {
    const player = players[activePlayerIndex];

    // Check Victory Condition
    if (tileNum >= settings.totalTiles) {
      handleGameWon(player);
      return;
    }

    // Check Ladder
    const ladder = activeBoardConfig.ladders.find((l) => l.start === tileNum);
    if (ladder) {
      triggerQuestionForTile('ladder', ladder.description, ladder.end);
      return;
    }

    // Check Snake
    const snake = activeBoardConfig.snakes.find((s) => s.start === tileNum);
    if (snake) {
      triggerQuestionForTile('snake', snake.description, undefined, snake.end);
      return;
    }

    // Check Question Tile
    const isQuestionTile =
      activeBoardConfig.questionTiles.includes(tileNum) ||
      settings.questionTrigger === 'every_tile';

    if (isQuestionTile) {
      triggerQuestionForTile('question');
      return;
    }

    // Regular Tile: Pass turn
    advanceTurn(diceValue === 6);
  };

  // Trigger question modal
  const triggerQuestionForTile = (
    type: 'ladder' | 'snake' | 'question',
    description?: string,
    pendingLadderEnd?: number,
    pendingSnakeEnd?: number
  ) => {
    // Determine level: if settings is forced, use it; otherwise use dynamic adaptive level
    const targetLevel: DifficultyLevel =
      settings.difficultyMode === 'adaptif'
        ? adaptiveState.currentLevel
        : (settings.difficultyMode as DifficultyLevel);

    const question = pickQuestion(questions, targetLevel, usedQuestionIds);
    setUsedQuestionIds((prev) => new Set(prev).add(question.id));

    // Softly duck BGM so student can concentrate on the question
    sound.duckBGM(true);

    setCurrentQuestion(question);
    setCurrentQuestionContext({
      type,
      description,
      pendingLadderEnd,
      pendingSnakeEnd,
    });
  };

  // Handle student answer submission
  const handleQuestionAnswer = (isCorrect: boolean, timeTakenSec: number) => {
    if (!currentQuestion) return;

    const activePlayer = players[activePlayerIndex];
    const currentStreak = isCorrect ? activePlayer.streak + 1 : 0;
    const maxStreak = Math.max(activePlayer.maxStreak, currentStreak);

    // Calculate score points
    const scoreResult = calculateQuestionScore(
      currentQuestion.level,
      isCorrect,
      activePlayer.streak,
      timeTakenSec,
      currentQuestionContext?.type
    );

    // Update Player stats
    const updatedPlayers = [...players];
    const updatedPlayer: Player = {
      ...activePlayer,
      score: activePlayer.score + scoreResult.points,
      streak: currentStreak,
      maxStreak,
      correctAnswers: activePlayer.correctAnswers + (isCorrect ? 1 : 0),
      totalAnswered: activePlayer.totalAnswered + 1,
    };
    updatedPlayers[activePlayerIndex] = updatedPlayer;
    setPlayers(updatedPlayers);

    // Update Adaptive Difficulty State
    const { nextLevel } = getNextAdaptiveLevel(
      settings.difficultyMode,
      adaptiveState,
      isCorrect
    );

    setAdaptiveState((prev) => ({
      currentLevel: nextLevel,
      streak: currentStreak,
      totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
      totalAnswered: prev.totalAnswered + 1,
      recentHistory: [...prev.recentHistory.slice(-4), isCorrect],
    }));

    // Handle Ladder / Snake post-question movements
    const context = currentQuestionContext;
    setCurrentQuestion(null);
    setCurrentQuestionContext(null);
    sound.duckBGM(false);

    if (context?.type === 'ladder') {
      if (isCorrect && context.pendingLadderEnd) {
        sound.playLadder();
        // Climb up ladder!
        animatePawnMovement(
          activePlayerIndex,
          updatedPlayer.position,
          context.pendingLadderEnd,
          (finalPos) => {
            if (finalPos >= settings.totalTiles) {
              handleGameWon(updatedPlayers[activePlayerIndex]);
            } else {
              advanceTurn(false);
            }
          }
        );
        return;
      } else {
        // Stay at ladder base
        advanceTurn(false);
        return;
      }
    } else if (context?.type === 'snake') {
      if (isCorrect) {
        // Escaped snake safely! Stay at current tile
        advanceTurn(false);
        return;
      } else if (context.pendingSnakeEnd) {
        // Slide down snake
        sound.playSnake();
        animatePawnMovement(
          activePlayerIndex,
          updatedPlayer.position,
          context.pendingSnakeEnd,
          () => {
            advanceTurn(false);
          }
        );
        return;
      }
    }

    advanceTurn(false);
  };

  // Advance turn to next player
  const advanceTurn = (bonusRoll: boolean) => {
    if (bonusRoll) {
      // Rolled 6 gets bonus roll!
      return;
    }

    setActivePlayerIndex((prev) => (prev + 1) % players.length);
    setTurnCount((prev) => prev + 1);
  };

  // Handle Game Victory
  const handleGameWon = (winningPlayer: Player) => {
    sound.stopBGM();
    setWinner(winningPlayer);

    // Record into Leaderboard
    const winAccuracy =
      winningPlayer.totalAnswered > 0
        ? Math.round((winningPlayer.correctAnswers / winningPlayer.totalAnswered) * 100)
        : 100;

    const rankTitle = calculateGeographyTitle(winningPlayer.score, winAccuracy);

    const newEntry: LeaderboardEntry = {
      id: `lb-${Date.now()}`,
      playerName: winningPlayer.name,
      playerClass: winningPlayer.className,
      score: winningPlayer.score,
      correctAnswers: winningPlayer.correctAnswers,
      totalAnswered: winningPlayer.totalAnswered,
      accuracy: winAccuracy,
      turns: turnCount,
      difficultyMode: settings.difficultyMode,
      date: new Date().toISOString().slice(0, 10),
      rankTitle,
    };

    setLeaderboard((prev) => [newEntry, ...prev]);
  };

  // Question Management Handlers (Mode Guru)
  const handleAddQuestion = (newQ: Question) => {
    setQuestions((prev) => [newQ, ...prev]);
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleResetQuestions = () => {
    setQuestions(INITIAL_GEOGRAPHY_QUESTIONS);
  };

  const handleClearLeaderboard = () => {
    setLeaderboard([]);
  };

  const handleExitGame = () => {
    if (window.confirm('Kembali ke menu pengaturan permainan? Sesi permainan saat ini akan dihentikan.')) {
      sound.stopBGM();
      setIsPlaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Main Content Area */}
      <main
        className={`${
          !isPlaying && !showLicensePage ? 'px-3 sm:px-5 pt-3 sm:pt-5 pb-1' : 'flex-1 p-3 sm:p-5'
        } max-w-7xl w-full mx-auto flex flex-col gap-4`}
      >
        {showLicensePage ? (
          /* LICENSE PAGE */
          <LicensePage onBack={handleCloseLicense} />
        ) : !isPlaying ? (
          /* SETUP SCREEN */
          <div className="pt-2 pb-1">
            <SetupScreen
              settings={settings}
              onUpdateSettings={setSettings}
              onStartGame={handleStartGame}
            />
          </div>
        ) : (
          /* ACTIVE GAMEPLAY SCREEN */
          <>
            {/* Header Scoreboard & Navigation */}
            <Scoreboard
              players={players}
              activePlayerIndex={activePlayerIndex}
              difficultyMode={settings.difficultyMode}
              currentAdaptiveLevel={adaptiveState.currentLevel}
              soundEnabled={settings.soundEnabled}
              bgmEnabled={settings.bgmEnabled}
              bgmVolume={settings.bgmVolume}
              onToggleSound={handleToggleSound}
              onToggleBgm={handleToggleBgm}
              onChangeBgmVolume={handleChangeBgmVolume}
              onOpenLeaderboard={() => setShowLeaderboard(true)}
              onOpenTeacherPanel={() => setShowTeacherPanel(true)}
              onOpenRules={() => setShowRules(true)}
              onExitGame={handleExitGame}
            />

            {/* Turn Notification Banner (e.g. roll exceeded finish, roll 6 bonus) */}
            {turnNotification && (
              <div
                className={`w-full max-w-2xl mx-auto p-3 sm:p-3.5 rounded-2xl border flex items-center gap-3 transition-all shadow-xl animate-bounce ${
                  turnNotification.type === 'bonus'
                    ? 'bg-amber-950/95 border-amber-500/80 text-amber-200 shadow-amber-950/40'
                    : 'bg-rose-950/95 border-rose-500/80 text-rose-200 shadow-rose-950/40'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-xl border ${
                    turnNotification.type === 'bonus'
                      ? 'bg-amber-500/20 border-amber-500/40'
                      : 'bg-rose-500/20 border-rose-500/40'
                  }`}
                >
                  {turnNotification.type === 'bonus' ? '🎲' : '⚠️'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-black flex items-center gap-2">
                    <span>{turnNotification.title}</span>
                    {turnNotification.type === 'bonus' && (
                      <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Kocok Lagi!
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] sm:text-xs opacity-90 leading-tight mt-0.5">
                    {turnNotification.message}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTurnNotification(null)}
                  className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white text-xs cursor-pointer"
                  title="Tutup Notifikasi"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Game Arena: Desktop (Left/Right Wings) vs Tablet/Mobile (Bottom Rollers) */}
            {(() => {
              // Group player indices by wing placement according to rules:
              // - 2 players: P1 left, P2 right
              // - 3 players: P1 & P2 left, P3 right
              // - 4 players: P1 & P2 left, P3 & P4 right
              // - 1 player: P1 left
              const leftIndices: number[] = [];
              const rightIndices: number[] = [];

              if (players.length <= 1) {
                leftIndices.push(0);
              } else if (players.length === 2) {
                leftIndices.push(0);
                rightIndices.push(1);
              } else if (players.length === 3) {
                leftIndices.push(0, 1);
                rightIndices.push(2);
              } else {
                leftIndices.push(0, 1);
                rightIndices.push(2, 3);
              }

              return (
                <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center lg:items-center justify-center gap-3.5 sm:gap-4">
                  {/* SISI KIRI (Khusus Layar Desktop / Layar Lebar >= 1024px): Pemain 1 (& Pemain 2 jika 3-4 pemain) */}
                  <div className="hidden lg:flex flex-col gap-2.5 sm:gap-3 w-56 xl:w-64 shrink-0 self-center">
                    <div className="text-[11px] font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5 px-1">
                      <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                      <span>
                        Sisi Kiri{' '}
                        {players.length === 2
                          ? '(Pemain 1)'
                          : players.length === 1
                          ? '(Pemain 1)'
                          : '(P1 & P2)'}
                      </span>
                    </div>
                    {leftIndices.map((idx) => {
                      const p = players[idx];
                      if (!p) return null;
                      return (
                        <PlayerRollWing
                          key={`desktop-left-${p.id}`}
                          player={p}
                          playerIndex={idx}
                          totalPlayers={players.length}
                          isActive={activePlayerIndex === idx}
                          onRoll={() => handleRollDice()}
                          disabled={
                            isMovingPawn ||
                            Boolean(currentQuestion) ||
                            Boolean(winner) ||
                            p.position >= settings.totalTiles ||
                            activePlayerIndex !== idx
                          }
                          isRolling={isDiceRolling}
                          displayValue={diceDisplayValue}
                          totalTiles={settings.totalTiles}
                        />
                      );
                    })}
                  </div>

                  {/* BAGIAN TENGAH: Papan Ular Tangga + (Khusus Layar Tablet & Mobile: Kocok Dadu di Bawah) */}
                  <div className="w-full max-w-[580px] lg:max-w-[620px] xl:max-w-[660px] flex flex-col items-center gap-3">
                    {/* Snakes & Ladders Board */}
                    <Board
                      config={activeBoardConfig}
                      players={players}
                      activePlayerIndex={activePlayerIndex}
                      highlightedTile={
                        players[activePlayerIndex] ? players[activePlayerIndex].position : null
                      }
                    />

                    {/* KHUSUS PADA LAYAR TABLET & MOBILE (< 1024px): KOCOK DADU DI BAWAH PAPAN */}
                    <div className="w-full max-w-[580px] lg:hidden mt-1 sm:mt-2">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between px-1 mb-1.5">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                          <span>Kocok Dadu Pemain</span>
                        </span>
                        <span className="text-[10px] text-slate-500 font-normal">
                          Giliran:{' '}
                          <strong className="text-amber-400 font-bold">
                            {players[activePlayerIndex]?.name}
                          </strong>
                        </span>
                      </div>

                      <div
                        className={`grid gap-2 sm:gap-2.5 ${
                          players.length === 2
                            ? 'grid-cols-2'
                            : players.length === 3
                            ? 'grid-cols-1 sm:grid-cols-3'
                            : 'grid-cols-2 sm:grid-cols-4'
                        }`}
                      >
                        {players.map((p, idx) => (
                          <PlayerRollWing
                            key={`mobile-${p.id}`}
                            player={p}
                            playerIndex={idx}
                            totalPlayers={players.length}
                            isActive={activePlayerIndex === idx}
                            onRoll={() => handleRollDice()}
                            disabled={
                              isMovingPawn ||
                              Boolean(currentQuestion) ||
                              Boolean(winner) ||
                              p.position >= settings.totalTiles ||
                              activePlayerIndex !== idx
                            }
                            isRolling={isDiceRolling}
                            displayValue={diceDisplayValue}
                            totalTiles={settings.totalTiles}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* SISI KANAN (Khusus Layar Desktop / Layar Lebar >= 1024px): Pemain 2 (jika 2 pemain) atau Pemain 3 & 4 */}
                  {rightIndices.length > 0 && (
                    <div className="hidden lg:flex flex-col gap-2.5 sm:gap-3 w-56 xl:w-64 shrink-0 self-center">
                      <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between px-1">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                          <span>
                            Sisi Kanan{' '}
                            {players.length === 2
                              ? '(Pemain 2)'
                              : players.length === 3
                              ? '(Pemain 3)'
                              : '(P3 & P4)'}
                          </span>
                        </span>
                      </div>
                      {rightIndices.map((idx) => {
                        const p = players[idx];
                        if (!p) return null;
                        return (
                          <PlayerRollWing
                            key={`desktop-right-${p.id}`}
                            player={p}
                            playerIndex={idx}
                            totalPlayers={players.length}
                            isActive={activePlayerIndex === idx}
                            onRoll={() => handleRollDice()}
                            disabled={
                              isMovingPawn ||
                              Boolean(currentQuestion) ||
                              Boolean(winner) ||
                              p.position >= settings.totalTiles ||
                              activePlayerIndex !== idx
                            }
                            isRolling={isDiceRolling}
                            displayValue={diceDisplayValue}
                            totalTiles={settings.totalTiles}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

          </>
        )}
      </main>

      {/* Footer - Only on Main Page */}
      {!isPlaying && !showLicensePage && (
        <footer className="w-full bg-slate-950/90 pt-1 pb-5 px-4 text-center text-sm sm:text-base text-slate-400">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <p>
              Dibuat oleh{' '}
              <a
                href="https://github.com/ikhwanulmuhajir/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-400 hover:text-sky-300 underline decoration-sky-400/50 underline-offset-4 transition-colors"
              >
                Ikhwanul Muhajir
              </a>
            </p>
            <span className="text-slate-700" aria-hidden="true">
              •
            </span>
            <a
              href="#lisensi"
              onClick={handleOpenLicense}
              className="font-semibold text-slate-300 hover:text-sky-300 underline decoration-slate-500/60 hover:decoration-sky-400/60 underline-offset-4 transition-colors"
            >
              Lisensi GNU GPL v3
            </a>
          </div>
        </footer>
      )}

      {/* QUESTION MODAL */}
      {currentQuestion && (
        <QuestionModal
          question={currentQuestion}
          playerName={players[activePlayerIndex]?.name || 'Siswa'}
          playerAvatar={players[activePlayerIndex]?.avatarIcon || '🧭'}
          playerStreak={players[activePlayerIndex]?.streak || 0}
          currentAdaptiveLevel={adaptiveState.currentLevel}
          tileContext={currentQuestionContext || undefined}
          timeLimitSec={settings.timeLimitPerQuestion}
          onAnswer={handleQuestionAnswer}
        />
      )}

      {/* TEACHER MANAGEMENT PANEL */}
      {showTeacherPanel && (
        <TeacherPanel
          questions={questions}
          settings={settings}
          onUpdateSettings={setSettings}
          onAddQuestion={handleAddQuestion}
          onDeleteQuestion={handleDeleteQuestion}
          onResetQuestions={handleResetQuestions}
          onClose={() => setShowTeacherPanel(false)}
        />
      )}

      {/* LEADERBOARD MODAL */}
      {showLeaderboard && (
        <LeaderboardModal
          entries={leaderboard}
          onClose={() => setShowLeaderboard(false)}
          onClear={handleClearLeaderboard}
        />
      )}

      {/* RULES MODAL */}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}

      {/* GAME OVER MODAL */}
      {winner && (
        <GameOverModal
          players={players}
          winner={winner}
          turns={turnCount}
          onPlayAgain={() => handleStartGame(players)}
          onOpenLeaderboard={() => {
            setWinner(null);
            setShowLeaderboard(true);
          }}
        />
      )}
    </div>
  );
}
