// Validation shared by the server actions and the question importer.
import { z } from 'zod';

export const MAX_SUBJECT_LENGTH = 60;
export const MAX_TAGS = 10;
export const MAX_TAG_LENGTH = 30;
export const MAX_EXPLANATION_LENGTH = 500;

const explanation = z.string().trim()
  .max(MAX_EXPLANATION_LENGTH, `Use ${MAX_EXPLANATION_LENGTH} characters or fewer.`)
  .optional();

/** The database rejects empty (undefined) fields, so a blank explanation is removed completely. */
function dropBlankExplanation<T extends { explanation?: string }>({ explanation, ...question }: T) {
  return explanation ? { ...question, explanation } : question;
}

export const multipleChoiceQuestionSchema = z.object({
  question: z.string().min(1, 'Question is required.'),
  options: z.array(z.string().min(1, 'Option cannot be empty.')).min(2, 'At least two options are required.'),
  correctAnswerIndex: z.coerce.number().int(),
  explanation,
}).refine(q => q.correctAnswerIndex >= 0 && q.correctAnswerIndex < q.options.length, {
  message: 'Select the correct answer.',
  path: ['correctAnswerIndex'],
});

export const trueFalseQuestionSchema = z.object({
  question: z.string().min(1, 'Question is required.'),
  correctAnswer: z.boolean(),
  explanation,
});

export const identificationQuestionSchema = z.object({
  question: z.string().min(1, 'Question is required.'),
  answers: z.array(z.string().trim().min(1, 'Answer cannot be empty.')).min(1, 'An answer is required.'),
  explanation,
});

export const quizDataSchema = z.object({
  title: z.string().min(1, 'Quiz title is required.'),
  subject: z.string().trim().max(MAX_SUBJECT_LENGTH, 'Subject is too long.').default(''),
  tags: z.array(z.string().trim().min(1).max(MAX_TAG_LENGTH, 'A tag is too long.')).max(MAX_TAGS, 'Too many tags.').default([]),
  multipleChoiceQuestions: z.array(multipleChoiceQuestionSchema.transform(dropBlankExplanation)),
  trueFalseQuestions: z.array(trueFalseQuestionSchema.transform(dropBlankExplanation)),
  identificationQuestions: z.array(identificationQuestionSchema.transform(dropBlankExplanation)).default([]),
});

export type QuizData = z.input<typeof quizDataSchema>;
