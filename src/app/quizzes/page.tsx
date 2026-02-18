import Link from 'next/link';
import { getAllQuizzes } from '@/lib/quiz-store';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ListChecks, Pencil, Play, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { QuizCardActions } from '@/components/quiz-card-actions';

export const dynamic = 'force-dynamic';

export default async function QuizzesPage() {
    const quizzes = await getAllQuizzes();

    return (
        <main className="flex-1 p-4 md:p-6">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-4xl font-bold tracking-tight font-headline">My Quizzes</h1>
                <Button asChild>
                    <Link href="/">Create New Quiz</Link>
                </Button>
            </div>
            
            {quizzes.length === 0 ? (
                 <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm h-[400px]">
                    <div className="flex flex-col items-center gap-1 text-center">
                        <ListChecks className="h-12 w-12 text-muted-foreground" />
                        <h3 className="text-2xl font-bold tracking-tight">You have no quizzes</h3>
                        <p className="text-sm text-muted-foreground">Get started by creating a new quiz.</p>
                        <Button className="mt-4" asChild>
                            <Link href="/">Create a Quiz</Link>
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {quizzes.map((quiz) => {
                        let createdAtText: string;
                        try {
                            // Defensive date formatting to prevent render crashes
                            createdAtText = formatDistanceToNow(quiz.createdAt, { addSuffix: true });
                        } catch (error) {
                            console.error(`Could not format date for quiz ${quiz.id}`, error);
                            createdAtText = "a while ago";
                        }

                        return (
                            <Card key={quiz.id} className="flex flex-col">
                                <CardHeader>
                                    <CardTitle className="truncate">{quiz.title}</CardTitle>
                                    <CardDescription>
                                        Created {createdAtText}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <p className="text-sm text-muted-foreground">
                                        {(quiz.multipleChoiceQuestions || []).length} Multiple Choice
                                        <br />
                                        {(quiz.trueFalseQuestions || []).length} True/False
                                    </p>
                                </CardContent>
                                <CardFooter className="grid grid-cols-2 gap-2">
                                    <Button asChild>
                                        <Link href={`/quiz/${quiz.id}`}>
                                            <Play className="mr-2 h-4 w-4" />
                                            Take Quiz
                                        </Link>
                                    </Button>
                                    <Button asChild variant="outline">
                                        <Link href={`/quiz/${quiz.id}/edit`}>
                                            <Pencil className="mr-2 h-4 w-4" />
                                            Edit
                                        </Link>
                                    </Button>
                                    <Button asChild variant="secondary">
                                        <Link href={`/quiz/${quiz.id}/leaderboard`}>
                                            <Users className="mr-2 h-4 w-4" />
                                            Entries
                                        </Link>
                                    </Button>
                                    <QuizCardActions quizId={quiz.id} />
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            )}
        </main>
    );
}
