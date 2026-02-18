import type { GenerateQuizFromFileOutput } from '@/ai/flows/quiz-generation-from-file';

export type QuizEntry = {
    id: string;
    username: string;
    score: number;
    totalQuestions: number;
    timeTakenMs: number;
    completedAt: number;
};

export type Quiz = GenerateQuizFromFileOutput & {
  id: string;
  title: string;
  createdAt: number;
  entries: QuizEntry[];
};

export type MultipleChoiceQuestion = Quiz['multipleChoiceQuestions'][0];
export type TrueFalseQuestion = Quiz['trueFalseQuestions'][0];

export type Question = (MultipleChoiceQuestion & { type: 'multiple-choice' }) | (TrueFalseQuestion & { type: 'true-false' });

export type UserAnswers = {
  [questionIndex: number]: number | boolean;
};
