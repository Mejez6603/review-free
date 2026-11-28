import { getQuiz } from '@/lib/database/quiz-repository';
import { notFound } from 'next/navigation';
import { QuizPlayer } from '@/components/quiz/quiz-player';
import { toQuestions } from '@/lib/quiz/question-list';

type QuizPageProps = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ mode?: string }>;
};

export default async function QuizPage({ params, searchParams }: QuizPageProps) {
    const practice = (await searchParams).mode === 'practice';
    const quiz = await getQuiz((await params).id);

    if (!quiz) {
        notFound();
    }

    const questions = toQuestions(quiz);

    return (
        <main className="flex-1 flex items-center justify-center p-4">
             <QuizPlayer key={practice ? 'practice' : 'quiz'} quiz={quiz} questions={questions} practice={practice} />
        </main>
    );
}
