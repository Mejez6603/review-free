import type { Quiz } from '@/lib/quiz/types';

export type QuizFilter = { search: string; subject: string; tag: string };

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Search looks in the title, subject and tags. Subject and tag filters must match exactly. */
export function filterQuizzes(quizzes: Quiz[], { search, subject, tag }: QuizFilter): Quiz[] {
    const term = search.toLowerCase();
    return quizzes.filter(quiz =>
        (!term || [quiz.title, quiz.subject, ...quiz.tags].some(text => text.toLowerCase().includes(term)))
        && (!subject || same(quiz.subject, subject))
        && (!tag || quiz.tags.some(quizTag => same(quizTag, tag))));
}

/** Every subject in use, once each, in alphabetical order. */
export function listSubjects(quizzes: Quiz[]): string[] {
    const subjects = new Map<string, string>();
    for (const { subject } of quizzes) {
        if (subject && !subjects.has(subject.toLowerCase())) subjects.set(subject.toLowerCase(), subject);
    }
    return [...subjects.values()].sort((a, b) => a.localeCompare(b));
}
