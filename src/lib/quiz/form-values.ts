// The shape of the quiz editor's fields, and conversion to and from saved quizzes.
// Tags and alternative answers are typed as plain text in the editor.
import { z } from 'zod';
import { MAX_EXPLANATION_LENGTH, MAX_SUBJECT_LENGTH, MAX_TAG_LENGTH, MAX_TAGS, multipleChoiceQuestionSchema, trueFalseQuestionSchema, type QuizData } from '@/lib/quiz/schema';
import type { IdentificationQuestion, Quiz } from '@/lib/quiz/types';

/** "math, Grade 7, math" becomes ["math", "Grade 7"]. */
export function parseTags(text: string): string[] {
  const unique = new Map<string, string>();
  for (const tag of text.split(',').map(part => part.trim()).filter(Boolean)) {
    if (!unique.has(tag.toLowerCase())) unique.set(tag.toLowerCase(), tag);
  }
  return [...unique.values()];
}

const splitAlternatives = (text: string) => text.split(';').map(part => part.trim()).filter(Boolean);

export const quizFormSchema = z.object({
  title: z.string().min(1, 'Quiz title is required.'),
  subject: z.string().max(MAX_SUBJECT_LENGTH, `Use ${MAX_SUBJECT_LENGTH} characters or fewer.`),
  tags: z.string().refine(text => {
    const tags = parseTags(text);
    return tags.length <= MAX_TAGS && tags.every(tag => tag.length <= MAX_TAG_LENGTH);
  }, `Use up to ${MAX_TAGS} tags of ${MAX_TAG_LENGTH} characters or fewer.`),
  multipleChoiceQuestions: z.array(multipleChoiceQuestionSchema),
  trueFalseQuestions: z.array(trueFalseQuestionSchema),
  identificationQuestions: z.array(z.object({
    question: z.string().min(1, 'Question is required.'),
    answer: z.string().trim().min(1, 'Answer is required.'),
    alternatives: z.string(),
    explanation: z.string().max(MAX_EXPLANATION_LENGTH, `Use ${MAX_EXPLANATION_LENGTH} characters or fewer.`).optional(),
  })),
}).refine(
  data => data.multipleChoiceQuestions.length + data.trueFalseQuestions.length + data.identificationQuestions.length > 0,
  { message: 'A quiz must have at least one question.', path: ['root'] },
);

export type QuizFormValues = z.infer<typeof quizFormSchema>;

export const emptyQuizForm: QuizFormValues = {
  title: '',
  subject: '',
  tags: '',
  multipleChoiceQuestions: [],
  trueFalseQuestions: [],
  identificationQuestions: [],
};

export const toIdentificationField = ({ question, answers, explanation }: IdentificationQuestion) => ({
  question,
  answer: answers[0] ?? '',
  alternatives: answers.slice(1).join('; '),
  explanation: explanation ?? '',
});

export function toFormValues(quiz: Quiz): QuizFormValues {
  return {
    title: quiz.title,
    subject: quiz.subject,
    tags: quiz.tags.join(', '),
    multipleChoiceQuestions: quiz.multipleChoiceQuestions,
    trueFalseQuestions: quiz.trueFalseQuestions,
    identificationQuestions: quiz.identificationQuestions.map(toIdentificationField),
  };
}

export function toQuizData(values: QuizFormValues): QuizData {
  return {
    ...values,
    subject: values.subject.trim(),
    tags: parseTags(values.tags),
    identificationQuestions: values.identificationQuestions.map(q => ({
      question: q.question,
      answers: [q.answer.trim(), ...splitAlternatives(q.alternatives)],
      explanation: q.explanation,
    })),
  };
}
