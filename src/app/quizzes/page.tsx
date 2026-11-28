import Link from 'next/link';
import { getAllQuizzes } from '@/lib/database/quiz-repository';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ListChecks, Play, Search, Users } from 'lucide-react';
import { QuizOwnerActions } from '@/components/quiz/quiz-owner-actions';
import Form from 'next/form';
import { Input } from '@/components/ui/input';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { filterQuizzes, listSubjects } from '@/lib/quiz/filtering';
import { QuizCardActions } from '@/components/quiz/quiz-card-actions';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Quizzes' };

type QuizzesPageProps = {
    searchParams: Promise<{ q?: string | string[]; subject?: string | string[]; tag?: string | string[] }>;
};

const readParam = (value: string | string[] | undefined) => (typeof value === 'string' ? value : '').trim();

export default async function QuizzesPage({ searchParams }: QuizzesPageProps) {
    const params = await searchParams;
    const filter = { search: readParam(params.q), subject: readParam(params.subject), tag: readParam(params.tag) };
    const isFiltered = Boolean(filter.search || filter.subject || filter.tag);
    const allQuizzes = await getAllQuizzes();
    const quizzes = filterQuizzes(allQuizzes, filter);
    const subjects = listSubjects(allQuizzes);

    return (
        <main className="flex-1 p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight font-headline">Quizzes</h1>
                <Button asChild>
                    <Link href="/">Create New Quiz</Link>
                </Button>
            </div>

            {allQuizzes.length > 0 && (
                // The key resets the boxes when the filters change.
                <Form key={JSON.stringify(filter)} action="/quizzes" className="flex max-w-2xl flex-col gap-2 mb-6 sm:flex-row">
                    <Input name="q" type="search" defaultValue={filter.search} placeholder="Search title, subject or tag" aria-label="Search quizzes" />
                    {subjects.length > 0 && (
                        <select
                            name="subject"
                            aria-label="Subject"
                            defaultValue={subjects.find(s => s.toLowerCase() === filter.subject.toLowerCase()) ?? ''}
                            className="h-10 shrink-0 rounded-md border border-input bg-background px-3 text-base sm:max-w-[12rem] sm:text-sm"
                        >
                            <option value="">All subjects</option>
                            {subjects.map(subject => <option key={subject} value={subject}>{subject}</option>)}
                        </select>
                    )}
                    {filter.tag && <input type="hidden" name="tag" value={filter.tag} />}
                    <Button type="submit" variant="secondary">
                        <Search className="mr-2 h-4 w-4" />
                        Search
                    </Button>
                    {isFiltered && (
                        <Button asChild variant="ghost">
                            <Link href="/quizzes">Clear</Link>
                        </Button>
                    )}
                </Form>
            )}
            {filter.tag && <p className="mb-4 text-sm text-muted-foreground">Showing quizzes tagged &quot;{filter.tag}&quot;.</p>}

            {allQuizzes.length > 0 && quizzes.length === 0 ? (
                <p className="text-muted-foreground">No quizzes match your search.</p>
            ) : quizzes.length === 0 ? (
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
                                    <CardTitle className="line-clamp-2 break-words">{quiz.title}</CardTitle>
                                    <CardDescription>
                                        Created {createdAtText}
                                    </CardDescription>
                                    {(quiz.subject || quiz.tags.length > 0) && (
                                        <div className="flex flex-wrap gap-1 pt-1">
                                            {quiz.subject && (
                                                <Link href={{ pathname: '/quizzes', query: { subject: quiz.subject } }}>
                                                    <Badge className="break-all">{quiz.subject}</Badge>
                                                </Link>
                                            )}
                                            {quiz.tags.map(tag => (
                                                <Link key={tag} href={{ pathname: '/quizzes', query: { tag } }}>
                                                    <Badge variant="outline" className="break-all">{tag}</Badge>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <p className="text-sm text-muted-foreground">
                                        {(quiz.multipleChoiceQuestions || []).length} Multiple Choice
                                        <br />
                                        {(quiz.trueFalseQuestions || []).length} True/False
                                        <br />
                                        {quiz.identificationQuestions.length} Identification
                                    </p>
                                </CardContent>
                                <CardFooter className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                                    <Button asChild>
                                        <Link href={`/quiz/${quiz.id}`}>
                                            <Play className="mr-2 h-4 w-4" />
                                            Take Quiz
                                        </Link>
                                    </Button>
                                    <Button asChild variant="secondary">
                                        <Link href={`/quiz/${quiz.id}/leaderboard`}>
                                            <Users className="mr-2 h-4 w-4" />
                                            Entries
                                        </Link>
                                    </Button>
                                    <QuizCardActions quizId={quiz.id} quizTitle={quiz.title} />
                                    <QuizOwnerActions quizId={quiz.id} quizTitle={quiz.title} />
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            )}
        </main>
    );
}
