import type { Question, UserAnswers } from '@/lib/quiz/types';

type Answer = UserAnswers[number] | undefined;

/** Ignores capital letters, extra spaces and a final period, so typed answers are judged fairly. */
export function normalizeAnswer(text: string): string {
    return text.normalize('NFKC').trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim().toLowerCase();
}

export function isCorrectAnswer(question: Question, answer: Answer): boolean {
    switch (question.type) {
        case 'multiple-choice':
            return answer === question.correctAnswerIndex;
        case 'true-false':
            return answer === question.correctAnswer;
        case 'identification':
            return typeof answer === 'string'
                && question.answers.some(accepted => normalizeAnswer(accepted) === normalizeAnswer(answer));
    }
}

export function correctAnswerText(question: Question): string {
    switch (question.type) {
        case 'multiple-choice':
            return question.options[question.correctAnswerIndex];
        case 'true-false':
            return question.correctAnswer ? 'True' : 'False';
        case 'identification':
            return question.answers[0];
    }
}

export function userAnswerText(question: Question, answer: Answer): string {
    if (question.type === 'multiple-choice' && typeof answer === 'number') return question.options[answer];
    if (question.type === 'true-false' && typeof answer === 'boolean') return answer ? 'True' : 'False';
    if (question.type === 'identification' && typeof answer === 'string') return answer;
    return 'Not answered';
}

export function missedQuestions(questions: Question[], answers: UserAnswers): Question[] {
    return questions.filter((question, index) => !isCorrectAnswer(question, answers[index]));
}

/** Browser storage key for the questions to practice again. */
export const practiceKey = (quizId: string) => `quiz_practice_${quizId}`;
