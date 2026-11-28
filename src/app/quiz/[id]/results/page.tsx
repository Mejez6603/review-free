import { getQuiz } from '@/lib/database/quiz-repository';
import { notFound } from 'next/navigation';
import { QuizResults } from '@/components/quiz/quiz-results';

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
    const quiz = await getQuiz((await params).id);

    if (!quiz) {
        notFound();
    }

    return (
        <main className="flex-1 p-4 md:p-6 bg-background">
            <QuizResults quizId={quiz.id} quizTitle={quiz.title} />
        </main>
    );
}
