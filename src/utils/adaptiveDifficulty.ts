import { DifficultyLevel, DifficultyMode, Question } from '../types';

export interface AdaptiveState {
  currentLevel: DifficultyLevel;
  streak: number;
  totalCorrect: number;
  totalAnswered: number;
  recentHistory: boolean[]; // true = correct, false = wrong
}

export const INITIAL_ADAPTIVE_STATE: AdaptiveState = {
  currentLevel: 'mudah',
  streak: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  recentHistory: [],
};

/**
 * Determine next difficulty level dynamically based on student performance
 */
export function getNextAdaptiveLevel(
  mode: DifficultyMode,
  currentState: AdaptiveState,
  lastAnswerCorrect: boolean
): { nextLevel: DifficultyLevel; promoted: boolean; demoted: boolean } {
  if (mode === 'mudah') {
    return { nextLevel: 'mudah', promoted: false, demoted: false };
  }
  if (mode === 'sedang') {
    return { nextLevel: 'sedang', promoted: false, demoted: false };
  }

  // Dynamic Adaptive System:
  const newStreak = lastAnswerCorrect ? currentState.streak + 1 : 0;
  const recentHistory = [...currentState.recentHistory.slice(-4), lastAnswerCorrect];

  let nextLevel: DifficultyLevel = currentState.currentLevel;
  let promoted = false;
  let demoted = false;

  if (currentState.currentLevel === 'mudah') {
    // If student gets 2 correct in a row or 3 of last 4 correct, promote to 'sedang'
    const recentCorrect = recentHistory.filter(Boolean).length;
    if (newStreak >= 2 || (recentHistory.length >= 3 && recentCorrect >= 2 && lastAnswerCorrect)) {
      nextLevel = 'sedang';
      promoted = true;
    }
  } else if (currentState.currentLevel === 'sedang') {
    // If student gets wrong in 'sedang', demote back to 'mudah' to rebuild knowledge base
    if (!lastAnswerCorrect) {
      nextLevel = 'mudah';
      demoted = true;
    }
  }

  return { nextLevel, promoted, demoted };
}

/**
 * Calculate score for an answered question
 */
export function calculateQuestionScore(
  level: DifficultyLevel,
  isCorrect: boolean,
  currentStreak: number,
  timeTakenSec: number = 0,
  tileEventType?: 'ladder' | 'snake' | 'question'
): {
  points: number;
  basePoints: number;
  streakMultiplier: number;
  speedBonus: number;
  eventBonus: number;
} {
  if (!isCorrect) {
    return {
      points: 0,
      basePoints: 0,
      streakMultiplier: 1.0,
      speedBonus: 0,
      eventBonus: 0,
    };
  }

  const basePoints = level === 'mudah' ? 100 : 180;
  const streakMultiplier = currentStreak >= 4 ? 1.6 : currentStreak >= 2 ? 1.3 : currentStreak >= 1 ? 1.15 : 1.0;

  // Speed bonus if answered within 12 seconds
  let speedBonus = 0;
  if (timeTakenSec > 0 && timeTakenSec <= 8) {
    speedBonus = 30;
  } else if (timeTakenSec > 0 && timeTakenSec <= 15) {
    speedBonus = 15;
  }

  // Special tile event bonus
  let eventBonus = 0;
  if (tileEventType === 'ladder') {
    eventBonus = 50; // Bonus for climbing ladder with knowledge!
  } else if (tileEventType === 'snake') {
    eventBonus = 40; // Bonus for escaping or surviving snake!
  }

  const points = Math.round(basePoints * streakMultiplier + speedBonus + eventBonus);

  return {
    points,
    basePoints,
    streakMultiplier,
    speedBonus,
    eventBonus,
  };
}

/**
 * Filter questions according to required level and topic
 */
export function pickQuestion(
  questions: Question[],
  level: DifficultyLevel,
  usedIds: Set<string>,
  preferredTopic?: string
): Question {
  // Try matching level and unused
  let candidates = questions.filter((q) => q.level === level && !usedIds.has(q.id));

  if (preferredTopic && preferredTopic !== 'semua') {
    const topicCandidates = candidates.filter((q) => q.topic === preferredTopic);
    if (topicCandidates.length > 0) {
      candidates = topicCandidates;
    }
  }

  // If all of that level are used, reset used set for that level
  if (candidates.length === 0) {
    candidates = questions.filter((q) => q.level === level);
  }

  // If still empty (e.g. no questions at that level), fallback to any
  if (candidates.length === 0) {
    candidates = questions;
  }

  const randomIndex = Math.floor(Math.random() * candidates.length);
  const selectedQuestion = candidates[randomIndex];

  // Randomize option order (50% chance to swap [A, B] -> [B, A] and invert correctIndex)
  // This guarantees an unpredictable 50:50 distribution between option A and option B!
  const shouldSwap = Math.random() < 0.5;
  if (shouldSwap) {
    return {
      ...selectedQuestion,
      options: [selectedQuestion.options[1], selectedQuestion.options[0]],
      correctIndex: selectedQuestion.correctIndex === 0 ? 1 : 0,
    };
  }

  return {
    ...selectedQuestion,
    options: [selectedQuestion.options[0], selectedQuestion.options[1]],
  };
}
