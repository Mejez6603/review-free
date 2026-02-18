import { getQuiz } from '@/lib/quiz-store';
import { notFound } from 'next/navigation';
import { QuizPlayer } from '@/components/quiz-player';
import type { Question } from '@/lib/types';

export default async function QuizPage({ params }: { params: { id: string } }) {
    const quiz = await getQuiz(params.id);

    if (!quiz) {
        notFound();
    }

    const questions: Question[] = [
        ...quiz.multipleChoiceQuestions.map(q => ({ ...q, type: 'multiple-choice' as const })),
        ...quiz.trueFalseQuestions.map(q => ({ ...q, type: 'true-false' as const })),
    ];

    return (
        <main className="flex-1 flex items-center justify-center p-4">
             <QuizPlayer quiz={quiz} questions={questions} />
        </main>
    );
}
