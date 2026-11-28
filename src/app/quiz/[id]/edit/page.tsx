import { getQuiz } from '@/lib/database/quiz-repository';
import { notFound } from 'next/navigation';
import { EditQuizGate } from '@/components/quiz-editor/edit-quiz-gate';

export default async function EditQuizPage({ params }: { params: Promise<{ id: string }> }) {
    const quiz = await getQuiz((await params).id);

    if (!quiz) {
        notFound();
    }

    return (
        <main className="flex-1 flex flex-col items-center p-4 md:p-6">
            <div className="w-full max-w-4xl">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold tracking-tight font-headline">Edit Quiz</h1>
                    <p className="text-lg text-muted-foreground mt-2">Modify your quiz questions and title.</p>
                </div>
                <div className="flex flex-col items-center [&>form]:w-full">
                    <EditQuizGate quiz={quiz} />
                </div>
            </div>
        </main>
    );
}
