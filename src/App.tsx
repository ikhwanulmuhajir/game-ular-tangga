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
  const [winner, setWinner] = useState<Player | null>(null);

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
    setIsMovingPawn(true);

    const stepDirection = to > from ? 1 : -1;
    let curr = from;

    const stepInterval = setInterval(() => {
      curr += stepDirection;
      sound.playStep();

      setPlayers((prev) => {
        const copy = [...prev];
        copy[playerIdx] = { ...copy[playerIdx], position: curr };
        return copy;
      });

      if (curr === to) {
        clearInterval(stepInterval);
        setIsMovingPawn(false);
        onFinish(curr);
      }
    }, 180);
  };

  const [isDiceRolling, setIsDiceRolling] = useState<boolean>(false);
  const [diceDisplayValue, setDiceDisplayValue] = useState<number>(1);

  // Handle Dice Roll triggered by either Left or Right player button
  const handleRollDice = (directValue?: number) => {
    if (isMovingPawn || currentQuestion || isDiceRolling || winner) return;

    if (directValue && directValue >= 1 && directValue <= 6) {
      setLastDiceRoll(directValue);
      setDiceDisplayValue(directValue);
      const player = players[activePlayerIndex];
      const targetTile = Math.min(player.position + directValue, settings.totalTiles);
      animatePawnMovement(activePlayerIndex, player.position, targetTile, (landedTile) => {
        handleTileLanding(landedTile, directValue);
      });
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

        const player = players[activePlayerIndex];
        const targetTile = Math.min(player.position + finalValue, settings.totalTiles);
        animatePawnMovement(activePlayerIndex, player.position, targetTile, (landedTile) => {
          handleTileLanding(landedTile, finalValue);
        });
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-3 sm:p-5 flex flex-col gap-5">
        {!isPlaying ? (
          /* SETUP SCREEN */
          <div className="my-auto py-4">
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
            />

            {/* Game Arena: Board on Top, Dual Dice Rollers Directly Below Board */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column (lg: 8 cols): Board + Dual Dice Rollers Below Board */}
              <div className="lg:col-span-8 flex flex-col gap-4 items-center">
                {/* 1. Snakes and Ladders Board */}
                <Board
                  config={activeBoardConfig}
                  players={players}
                  activePlayerIndex={activePlayerIndex}
                  highlightedTile={
                    players[activePlayerIndex] ? players[activePlayerIndex].position : null
                  }
                />

                {/* 2. DICE ROLLER CONTROLS - LOCATED DIRECTLY BELOW THE BOARD */}
                <div className="w-full max-w-[720px]">
                  {players.length > 1 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Left Side Controller (Player 1 / Left Wing) */}
                      <PlayerRollWing
                        player={players[0]}
                        isActive={activePlayerIndex === 0 || (players.length > 2 && activePlayerIndex % 2 === 0)}
                        side="left"
                        label={players.length > 2 ? `Grup Kiri (${players.filter((_, i) => i % 2 === 0).map(p => p.name).join(', ')})` : 'Pemain Kiri (P1)'}
                        onRoll={handleRollDice}
                        disabled={isMovingPawn || Boolean(currentQuestion) || Boolean(winner) || (activePlayerIndex % 2 !== 0)}
                        isRolling={isDiceRolling}
                        displayValue={diceDisplayValue}
                      />

                      {/* Right Side Controller (Player 2 / Right Wing) */}
                      <PlayerRollWing
                        player={players[1]}
                        isActive={activePlayerIndex === 1 || (players.length > 2 && activePlayerIndex % 2 === 1)}
                        side="right"
                        label={players.length > 2 ? `Grup Kanan (${players.filter((_, i) => i % 2 === 1).map(p => p.name).join(', ')})` : 'Pemain Kanan (P2)'}
                        onRoll={handleRollDice}
                        disabled={isMovingPawn || Boolean(currentQuestion) || Boolean(winner) || (activePlayerIndex % 2 !== 1)}
                        isRolling={isDiceRolling}
                        displayValue={diceDisplayValue}
                      />
                    </div>
                  ) : (
                    /* Solo Player Single Roller */
                    <DiceRoller
                      activePlayer={players[0]}
                      onRoll={handleRollDice}
                      disabled={isMovingPawn || Boolean(currentQuestion) || Boolean(winner)}
                      lastRoll={lastDiceRoll}
                    />
                  )}
                </div>
              </div>

              {/* Right Column (lg: 4 cols): Info Cards, Dynamic Status & Guidance */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                {/* Active Turn Highlight Card */}
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Putaran Permainan:</span>
                    <span className="font-mono font-bold text-white">#{turnCount}</span>
                  </div>

                  {/* Quick Indicator who must roll right now */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-850 border border-amber-500/40">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl border shadow"
                      style={{ backgroundColor: players[activePlayerIndex]?.color, borderColor: '#ffffff' }}
                    >
                      {players[activePlayerIndex]?.avatarIcon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] text-amber-400 font-bold uppercase block tracking-wider">
                        Giliran Sekarang:
                      </span>
                      <h4 className="text-sm font-bold text-white truncate">
                        {players[activePlayerIndex]?.name}
                      </h4>
                      <span className="text-[10px] text-slate-400">
                        {players.length > 1
                          ? activePlayerIndex % 2 === 0
                            ? '⬅️ Tekan Tombol Dadu di Bawah Kiri'
                            : '➡️ Tekan Tombol Dadu di Bawah Kanan'
                          : 'Kocok dadu di bawah untuk melangkah'}
                      </span>
                    </div>
                  </div>

                  {/* Adaptive Status Card */}
                  <div className="p-3 rounded-xl bg-slate-850/80 border border-slate-750/80 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-300">
                        Level Kesulitan Sistem
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                          adaptiveState.currentLevel === 'sedang'
                            ? 'bg-amber-950/60 text-amber-300 border-amber-600/50'
                            : 'bg-emerald-950/60 text-emerald-300 border-emerald-600/50'
                        }`}
                      >
                        {adaptiveState.currentLevel}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {settings.difficultyMode === 'adaptif'
                        ? 'Sistem otomatis menyesuaikan tingkat kesulitan soal berdasarkan konsistensi jawaban siswa.'
                        : `Sistem dikunci pada soal Geografi tingkat ${settings.difficultyMode.toUpperCase()}.`}
                    </p>
                  </div>

                  {/* Legend / Guide */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div className="flex items-center gap-1.5 text-emerald-300 bg-emerald-950/30 p-2 rounded-lg border border-emerald-900/50">
                      <span className="text-xs">↑</span>
                      <span>Tangga: Naik Petak</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-rose-300 bg-rose-950/30 p-2 rounded-lg border border-rose-900/50">
                      <span className="text-xs">↓</span>
                      <span>Ular: Turun Petak</span>
                    </div>
                  </div>

                  {/* Exit / New Game button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Mulai sesi permainan baru atau ubah konfigurasi pemain?')) {
                          sound.stopBGM();
                          setIsPlaying(false);
                        }
                      }}
                      className="w-full py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-850 hover:bg-slate-800 border border-slate-750 transition-colors cursor-pointer"
                    >
                      Kembali ke Menu Utama
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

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
