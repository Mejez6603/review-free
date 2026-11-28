import type { Question, Quiz } from '@/lib/quiz/types';

/** All of a quiz's questions as one list. */
export function toQuestions(quiz: Quiz): Question[] {
    return [
        ...quiz.multipleChoiceQuestions.map(q => ({ ...q, type: 'multiple-choice' as const })),
        ...quiz.trueFalseQuestions.map(q => ({ ...q, type: 'true-false' as const })),
        ...quiz.identificationQuestions.map(q => ({ ...q, type: 'identification' as const })),
    ];
}
