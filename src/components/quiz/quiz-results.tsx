'use client';

import type { Question, UserAnswers } from '@/lib/quiz/types';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CheckCircle2, XCircle, RefreshCw, Trophy, Loader2 } from 'lucide-react';
import { ShareQuizButton } from '@/components/quiz/share-quiz-button';
import { ReportQuestionButton } from '@/components/quiz/report-question-button';
import { AnswerExplanation } from '@/components/quiz/answer-explanation';
import { MascotCheer } from '@/components/illustrations/quiz-mascots';
import { hasRound, ROUND_SIZE } from '@/lib/quiz/round';
import { cn } from '@/lib/utils';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { PieChart, Pie, Cell } from "recharts";
import { saveQuizEntryAction } from '@/app/actions';
import { correctAnswerText, isCorrectAnswer, missedQuestions, practiceKey, userAnswerText } from '@/lib/quiz/scoring';

type QuizResultsProps = {
    quizId: string;
    quizTitle: string;
};

export function QuizResults({ quizId, quizTitle }: QuizResultsProps) {
    const router = useRouter();
    const [score, setScore] = useState(0);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
    const [isLoading, setIsLoading] = useState(true);
    const effectRan = useRef(false);

    useEffect(() => {
        // In React 18's Strict Mode, effects run twice in development.
        // We use a ref to ensure this "process results" effect only runs once.
        if (effectRan.current === true) {
            return;
        }
        effectRan.current = true;

        const answersStr = localStorage.getItem(`quiz_answers_${quizId}`);
        const questionsStr = localStorage.getItem(`quiz_questions_${quizId}`);
        const username = localStorage.getItem(`quiz_username_${quizId}`);
        const startTimeStr = localStorage.getItem(`quiz_startTime_${quizId}`);

        if (answersStr && questionsStr && username && startTimeStr) {
            try {
                const answers = JSON.parse(answersStr);
                const storedQuestions = JSON.parse(questionsStr);
                setUserAnswers(answers);
                setQuestions(storedQuestions);

                const correctCount = storedQuestions.length - missedQuestions(storedQuestions, answers).length;
                setScore(correctCount);

                const startTime = parseInt(startTimeStr, 10);
                const timeTakenMs = Date.now() - startTime;

                saveQuizEntryAction({
                    quizId,
                    username,
                    score: correctCount,
                    totalQuestions: storedQuestions.length,
                    timeTakenMs,
                });

                // Clean up local storage
                localStorage.removeItem(`quiz_answers_${quizId}`);
                localStorage.removeItem(`quiz_questions_${quizId}`);
                localStorage.removeItem(`quiz_username_${quizId}`);
                localStorage.removeItem(`quiz_startTime_${quizId}`);

            } catch (error) {
                console.error("Failed to parse quiz results from localStorage", error);
                router.replace(`/quiz/${quizId}`);
            } finally {
                setIsLoading(false);
            }
        } else {
            // If no results, maybe user refreshed. Redirect to quiz start.
            router.replace(`/quiz/${quizId}`);
        }
    }, [quizId, router]);

    const handleTryAgain = () => {
        // Data is already cleared, so just redirect to start the quiz again
        router.push(`/quiz/${quizId}`);
    };

    const missed = missedQuestions(questions, userAnswers);

    const handleRetryMissed = () => {
        localStorage.setItem(practiceKey(quizId), JSON.stringify(missed));
        router.push(`/quiz/${quizId}?mode=practice`);
    };

    const scorePercentage = useMemo(() => {
        if (questions.length === 0) return 0;
        return Math.round((score / questions.length) * 100);
    }, [score, questions]);
    
    const chartData = useMemo(() => [
        { name: 'Correct', value: score, fill: 'var(--color-correct)' },
        { name: 'Incorrect', value: questions.length - score, fill: 'var(--color-incorrect)' },
    ], [score, questions.length]);

    const chartConfig = {
        correct: { label: "Correct", color: "hsl(var(--chart-1))" },
        incorrect: { label: "Incorrect", color: "hsl(var(--chart-2))" },
    } satisfies ChartConfig;

    if (isLoading) {
        return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader className="items-center text-center">
                    <MascotCheer score={score} total={questions.length} />
                    <CardTitle className="text-3xl font-bold font-headline">Quiz Complete!</CardTitle>
                    <CardDescription>You've finished the "{quizTitle}" quiz.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col md:flex-row items-center gap-6">
                    <div className="w-full md:w-1/2">
                        <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[250px]">
                            <PieChart>
                                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                                <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} strokeWidth={5} labelLine={false}>
                                    {chartData.map((entry) => (
                                      <Cell key={entry.name} fill={entry.fill} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ChartContainer>
                    </div>
                    <div className="w-full md:w-1/2 space-y-4 text-center md:text-left">
                        <div className="text-5xl font-bold font-headline">{scorePercentage}%</div>
                        <div className="text-muted-foreground">You answered {score} out of {questions.length} questions correctly.</div>
                        <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-4">
                            <Button onClick={handleTryAgain}>
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Try Again
                            </Button>
                            {missed.length > 0 && (
                                <Button variant="outline" onClick={handleRetryMissed}>
                                    Retry Missed ({missed.length})
                                </Button>
                            )}
                            {hasRound(questions.length) && (
                                <Button variant="outline" asChild>
                                    <Link href={`/quiz/${quizId}?mode=round`}>Quick Round ({ROUND_SIZE})</Link>
                                </Button>
                            )}
                            <Button variant="secondary" asChild>
                                <Link href={`/quiz/${quizId}/leaderboard`}>
                                    <Trophy className="mr-2 h-4 w-4" />
                                    Leaderboard
                                </Link>
                            </Button>
                            <ShareQuizButton quizId={quizId} quizTitle={quizTitle} />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Review Your Answers</CardTitle>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {questions.map((q, index) => {
                            const userAnswer = userAnswers[index];
                            const isCorrect = isCorrectAnswer(q, userAnswer);

                            return (
                                <AccordionItem value={`item-${index}`} key={index}>
                                    <AccordionTrigger className={cn("text-left hover:no-underline", isCorrect ? 'text-green-600' : 'text-red-600')}>
                                        <div className="flex items-center gap-2">
                                            {isCorrect ? <CheckCircle2 /> : <XCircle />}
                                            <span className="font-semibold text-foreground">{q.question}</span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="space-y-2 text-sm pl-10">
                                        <p>Your answer: <span className={cn(isCorrect ? 'text-green-700' : 'text-red-700', 'font-semibold')}>{userAnswerText(q, userAnswer)}</span></p>
                                        {!isCorrect && <p>Correct answer: <span className="font-semibold text-green-700">{correctAnswerText(q)}</span></p>}
                                        <AnswerExplanation text={q.explanation} />
                                        <ReportQuestionButton quizId={quizId} quizTitle={quizTitle} question={q} />
                                    </AccordionContent>
                                </AccordionItem>
                            );
                        })}
                    </Accordion>
                </CardContent>
            </Card>
        </div>
    );
}
