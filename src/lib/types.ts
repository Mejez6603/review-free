import type { GenerateQuizFromFileOutput } from '@/ai/flows/quiz-generation-from-file';

export type QuizEntry = {
    id: string;
    username: string;
    score: number;
    totalQuestions: number;
    timeTakenMs: number;
    completedAt: Date;
};

export type IdentificationQuestion = {
  question: string;
  /** Accepted answers. The first one is shown as the correct answer. */
  answers: string[];
};

export type Quiz = GenerateQuizFromFileOutput & {
  id: string;
  title: string;
  subject: string;
  tags: string[];
  identificationQuestions: IdentificationQuestion[];
  createdAt: Date;
  entries: QuizEntry[];
};

/** What is needed to create a quiz. Quizzes made by AI have no subject, tags or identification questions. */
export type QuizContent = GenerateQuizFromFileOutput &
  { title: string } &
  Partial<Pick<Quiz, 'subject' | 'tags' | 'identificationQuestions'>>;

export type MultipleChoiceQuestion = Quiz['multipleChoiceQuestions'][0];
export type TrueFalseQuestion = Quiz['trueFalseQuestions'][0];

export type Question =
  | (MultipleChoiceQuestion & { type: 'multiple-choice' })
  | (TrueFalseQuestion & { type: 'true-false' })
  | (IdentificationQuestion & { type: 'identification' });

export type UserAnswers = {
  [questionIndex: number]: number | boolean | string;
};
