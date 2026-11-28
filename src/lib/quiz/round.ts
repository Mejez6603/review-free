/** A short session of random questions. */
export const ROUND_SIZE = 20;

/**
 * full:     every question, with the score saved on the leaderboard
 * round:    ROUND_SIZE random questions, not saved on the leaderboard
 * practice: only the questions missed last time, not saved on the leaderboard
 */
export type QuizMode = 'full' | 'round' | 'practice';

/** Reads the ?mode= part of a quiz address. */
export function toQuizMode(value: string | undefined): QuizMode {
    return value === 'round' || value === 'practice' ? value : 'full';
}

/** A round is only offered when it is shorter than the whole quiz. */
export const hasRound = (questionCount: number) => questionCount > ROUND_SIZE;
