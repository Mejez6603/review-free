import type { GenerateQuizFromFileOutput } from '@/ai/flows/quiz-generation-from-file';

export type QuizEntry = {
    id: string;
    username: string;
    score: number;
    totalQuestions: number;
    timeTakenMs: number;
    completedAt: Date;
};

/** Optional on every question: why the answer is correct. */
type Explained = { explanation?: string };

export type IdentificationQuestion = Explained & {
  question: string;
  /** Accepted answers. The first one is shown as the correct answer. */
  answers: string[];
};

export type MultipleChoiceQuestion = GenerateQuizFromFileOutput['multipleChoiceQuestions'][number] & Explained;
export type TrueFalseQuestion = GenerateQuizFromFileOutput['trueFalseQuestions'][number] & Explained;

export type Quiz = {
  multipleChoiceQuestions: MultipleChoiceQuestion[];
  trueFalseQuestions: TrueFalseQuestion[];
  id: string;
  title: string;
  subject: string;
  tags: string[];
  identificationQuestions: IdentificationQuestion[];
  createdAt: Date;
  entries: QuizEntry[];
};

/** What is needed to create a quiz. Quizzes made by AI have no subject, tags or identification questions. */
export type QuizContent =
  Pick<Quiz, 'title' | 'multipleChoiceQuestions' | 'trueFalseQuestions'> &
  Partial<Pick<Quiz, 'subject' | 'tags' | 'identificationQuestions'>>;

export type Question =
  | (MultipleChoiceQuestion & { type: 'multiple-choice' })
  | (TrueFalseQuestion & { type: 'true-false' })
  | (IdentificationQuestion & { type: 'identification' });

export type UserAnswers = {
  [questionIndex: number]: number | boolean | string;
};
