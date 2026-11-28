import { getQuiz } from '@/lib/database/quiz-repository';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDistanceToNow } from 'date-fns';
import { Trophy, Clock } from 'lucide-react';
import { LeaderboardMascots } from '@/components/illustrations/leaderboard-mascots';
import { MascotCharacters } from '@/components/illustrations/mascot-characters';
import { ScrollArea } from '@/components/ui/scroll-area';

function formatTime(ms: number) {
  const seconds = (ms / 1000).toFixed(2);
  return `${seconds}s`;
}

export default async function LeaderboardPage({ params }: { params: Promise<{ id: string }> }) {
    const quiz = await getQuiz((await params).id);

    if (!quiz) {
        notFound();
    }

    const leaderboard = [...quiz.entries].sort((a, b) => {
        if (a.score !== b.score) {
            return b.score - a.score; // Higher score first
        }
        return a.timeTakenMs - b.timeTakenMs; // Faster time first
    });

    return (
        <main className="flex-1 w-full flex items-center p-4 md:p-6 overflow-hidden">
            {/* The tables come first: the mascots only use the space left beside them, on wide screens. */}
            <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(0,52rem)_minmax(0,1fr)] items-center gap-x-4 w-full max-w-[1900px] mx-auto">
                <div className="hidden xl:flex items-center justify-end min-w-0">
                    <div className="w-full max-w-[460px]">
                        <LeaderboardMascots />
                    </div>
                </div>
                <div className="w-full min-w-0 max-w-5xl mx-auto z-10">
                    <div className="text-center mb-8">
                        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight font-headline break-words">{quiz.title}</h1>
                        <p className="text-lg text-muted-foreground mt-2">Leaderboard & Entries</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <Card>
                            <CardHeader className="p-4 sm:p-6">
                                <CardTitle className="flex items-center gap-2"><Trophy className="text-yellow-500" /> Leaderboard</CardTitle>
                                <CardDescription>Top scores for this quiz.</CardDescription>
                            </CardHeader>
                            <CardContent className="px-1 pb-2 sm:px-6 sm:pb-6">
                                <ScrollArea className="h-[400px]">
                                    <Table className="[&_td]:px-2 [&_th]:px-2 sm:[&_td]:px-3 sm:[&_th]:px-3">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-10">Rank</TableHead>
                                                <TableHead>Username</TableHead>
                                                <TableHead className="text-right">Score</TableHead>
                                                <TableHead className="text-right">Time</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {leaderboard.length > 0 ? leaderboard.map((entry, index) => (
                                                <TableRow key={entry.id}>
                                                    <TableCell className="font-medium">{index + 1}</TableCell>
                                                    <TableCell className="break-words [overflow-wrap:anywhere]">{entry.username}</TableCell>
                                                    <TableCell className="text-right">{entry.score}/{entry.totalQuestions}</TableCell>
                                                    <TableCell className="text-right">{formatTime(entry.timeTakenMs)}</TableCell>
                                                </TableRow>
                                            )) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="text-center text-muted-foreground">No entries yet. Be the first to take the quiz!</TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </ScrollArea>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="p-4 sm:p-6">
                                <CardTitle className="flex items-center gap-2"><Clock /> All Entries</CardTitle>
                                <CardDescription>A log of every completed quiz attempt.</CardDescription>
                            </CardHeader>
                            <CardContent className="px-1 pb-2 sm:px-6 sm:pb-6">
                                <ScrollArea className="h-[400px]">
                                    <Table className="[&_td]:px-2 [&_th]:px-2 sm:[&_td]:px-3 sm:[&_th]:px-3">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Username</TableHead>
                                                <TableHead>Date</TableHead>
                                                <TableHead className="text-right">Score</TableHead>
                                                <TableHead className="text-right">Time</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {quiz.entries.length > 0 ? [...quiz.entries].sort((a,b) => b.completedAt.getTime() - a.completedAt.getTime()).map((entry) => (
                                                <TableRow key={entry.id}>
                                                    <TableCell className="break-words [overflow-wrap:anywhere]">{entry.username}</TableCell>
                                                    <TableCell>{formatDistanceToNow(entry.completedAt, { addSuffix: true })}</TableCell>
                                                    <TableCell className="text-right">{entry.score}/{entry.totalQuestions}</TableCell>
                                                    <TableCell className="text-right">{formatTime(entry.timeTakenMs)}</TableCell>
                                                </TableRow>
                                            )) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="text-center text-muted-foreground">No entries yet.</TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    </div>
                </div>
                 <div className="hidden xl:flex items-center justify-start min-w-0">
                    <div className="w-full max-w-[460px]">
                        <MascotCharacters />
                    </div>
                </div>
            </div>
        </main>
    );
}
