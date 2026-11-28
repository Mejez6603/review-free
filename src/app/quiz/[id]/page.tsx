import type { Metadata } from 'next';
import { cache } from 'react';
import { getQuiz } from '@/lib/database/quiz-repository';
import { notFound } from 'next/navigation';
import { QuizPlayer } from '@/components/quiz/quiz-player';
import { toQuestions } from '@/lib/quiz/question-list';
import { toQuizMode } from '@/lib/quiz/round';
import { SHARE_IMAGE, SITE_NAME } from '@/lib/config/site';

type QuizPageProps = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ mode?: string }>;
};

// The page and its link preview share one database read.
const loadQuiz = cache(getQuiz);

/** Gives each shared quiz link its own title and description. */
export async function generateMetadata({ params }: QuizPageProps): Promise<Metadata> {
    const { id } = await params;
    const quiz = await loadQuiz(id);
    if (!quiz) return { title: 'Quiz Not Found' };

    const count = toQuestions(quiz).length;
    const subject = quiz.subject ? ` ${quiz.subject}.` : '';
    const description = `${count} practice question${count === 1 ? '' : 's'}.${subject} Free, no sign-up needed.`;

    return {
        title: quiz.title,
        description,
        openGraph: {
            type: 'website',
            siteName: SITE_NAME,
            url: `/quiz/${id}`,
            title: quiz.title,
            description,
            images: [SHARE_IMAGE],
        },
        twitter: { card: 'summary_large_image', title: quiz.title, description, images: [SHARE_IMAGE.url] },
    };
}

export default async function QuizPage({ params, searchParams }: QuizPageProps) {
    const mode = toQuizMode((await searchParams).mode);
    const quiz = await loadQuiz((await params).id);

    if (!quiz) {
        notFound();
    }

    const questions = toQuestions(quiz);

    return (
        <main className="flex-1 flex items-center justify-center p-4">
             <QuizPlayer key={mode} quiz={quiz} questions={questions} mode={mode} />
        </main>
    );
}
