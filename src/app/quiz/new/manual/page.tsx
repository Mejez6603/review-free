import { QuizEditorForm } from '@/components/quiz-editor/quiz-editor-form';

export default function ManualQuizPage() {
  return (
    <main className="flex-1 flex flex-col items-center p-4 md:p-6">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tight font-headline">Create Quiz Manually</h1>
            <p className="text-lg text-muted-foreground mt-2">Design your quiz from scratch.</p>
        </div>
        <QuizEditorForm />
      </div>
    </main>
  );
}
