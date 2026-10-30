export type DifficultyLevel = 'mudah' | 'sedang';

export type DifficultyMode = 'adaptif' | 'mudah' | 'sedang';

export type QuestionTopic =
  | 'litosfer'
  | 'atmosfer'
  | 'hidrosfer'
  | 'biosfer'
  | 'indonesia'
  | 'peta_sig'
  | 'umum';

export interface Question {
  id: string;
  topic: QuestionTopic;
  level: DifficultyLevel;
  prompt: string;
  options: [string, string]; // Exactly 2 options as requested
  correctIndex: 0 | 1;
  explanation: string;
  sourceOrClue?: string;
  isCustom?: boolean;
}

export interface Player {
  id: string;
  name: string;
  className: string;
  color: string;
  avatarIcon: string;
  position: number; // 1 to totalTiles
  score: number;
  streak: number;
  maxStreak: number;
  correctAnswers: number;
  totalAnswered: number;
  lastDice: number | null;
}

export interface SnakeOrLadder {
  start: number;
  end: number;
  type: 'snake' | 'ladder';
  description?: string;
}

export interface BoardConfig {
  totalTiles: number; // 100 or 50
  columns: number; // 10
  rows: number; // 10 or 5
  snakes: SnakeOrLadder[];
  ladders: SnakeOrLadder[];
  questionTiles: number[];
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  playerClass: string;
  score: number;
  correctAnswers: number;
  totalAnswered: number;
  accuracy: number;
  turns: number;
  difficultyMode: DifficultyMode;
  date: string;
  rankTitle: string;
}

export interface GameSettings {
  totalTiles: 100 | 50;
  difficultyMode: DifficultyMode;
  questionTrigger: 'special_tiles' | 'every_tile' | 'snakes_and_ladders';
  soundEnabled: boolean;
  bgmEnabled: boolean;
  bgmVolume: number; // 0.0 to 1.0
  timeLimitPerQuestion: number; // in seconds, 0 = unlimited
}
