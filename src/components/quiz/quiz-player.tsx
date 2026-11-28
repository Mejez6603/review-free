'use client';

import type { Quiz, Question, UserAnswers } from '@/lib/quiz/types';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { correctAnswerText, isCorrectAnswer, missedQuestions, practiceKey } from '@/lib/quiz/scoring';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"

type QuizPlayerProps = {
  quiz: Quiz;
  questions: Question[];
  /** Retry only missed questions. Nothing is added to the leaderboard. */
  practice?: boolean;
};

type SavedProgress = {
  // The quiz as it was when this attempt began, so an edited quiz starts over.
  signature: string;
  questions: Question[];
  index: number;
  answers: UserAnswers;
  revealed: number[];
};

const progressKey = (quizId: string) => `quiz_progress_${quizId}`;

const shuffle = <T,>(items: T[]): T[] => [...items].sort(() => Math.random() - 0.5);

function readJson<T>(key: string): T | undefined {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? undefined;
  } catch {
    return undefined;
  }
}

export function QuizPlayer({ quiz, questions, practice = false }: QuizPlayerProps) {
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);
  const [revealedAnswers, setRevealedAnswers] = useState(new Set<number>());
  const [shuffledOptions, setShuffledOptions] = useState<{ text: string, originalIndex: number }[]>([]);

  const [username, setUsername] = useState('');
  const [isUsernamePromptOpen, setIsUsernamePromptOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [practiceScore, setPracticeScore] = useState<number | null>(null);

  useEffect(() => {
    if (practice) {
      // Only keep saved questions that are still part of the quiz.
      const current = new Set(questions.map(q => JSON.stringify(q)));
      const saved = (readJson<Question[]>(practiceKey(quiz.id)) ?? [])
        .filter(q => current.has(JSON.stringify(q)));
      if (saved.length === 0) {
        router.replace(`/quiz/${quiz.id}`);
        return;
      }
      setShuffledQuestions(shuffle(saved));
      setIsLoading(false);
      return;
    }

    const storedUsername = localStorage.getItem(`quiz_username_${quiz.id}`);
    if (storedUsername) {
      setUsername(storedUsername);
    } else {
      setIsUsernamePromptOpen(true);
    }

    const progress = readJson<SavedProgress>(progressKey(quiz.id));
    if (storedUsername && progress && progress.signature === JSON.stringify(questions)) {
      setShuffledQuestions(progress.questions);
      setCurrentQuestionIndex(progress.index);
      setUserAnswers(progress.answers);
      setRevealedAnswers(new Set(progress.revealed));
    } else {
      setShuffledQuestions(shuffle(questions));
    }
    setIsLoading(false);
  }, [quiz.id, questions, practice, router]);

  // Remember the attempt so refreshing the page does not lose it.
  useEffect(() => {
    if (practice || shuffledQuestions.length === 0) return;
    const progress: SavedProgress = {
      signature: JSON.stringify(questions),
      questions: shuffledQuestions,
      index: currentQuestionIndex,
      answers: userAnswers,
      revealed: [...revealedAnswers],
    };
    localStorage.setItem(progressKey(quiz.id), JSON.stringify(progress));
  }, [practice, quiz.id, questions, shuffledQuestions, currentQuestionIndex, userAnswers, revealedAnswers]);

  const restartPractice = (nextQuestions: Question[]) => {
    localStorage.setItem(practiceKey(quiz.id), JSON.stringify(nextQuestions));
    setShuffledQuestions(shuffle(nextQuestions));
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setRevealedAnswers(new Set());
    setPracticeScore(null);
  };


  const currentQuestion = useMemo(() => shuffledQuestions[currentQuestionIndex], [currentQuestionIndex, shuffledQuestions]);

  useEffect(() => {
    if (currentQuestion && currentQuestion.type === 'multiple-choice') {
        const optionsWithOriginalIndex = currentQuestion.options.map((option, index) => ({
            text: option,
            originalIndex: index,
        }));
        setShuffledOptions(optionsWithOriginalIndex.sort(() => Math.random() - 0.5));
    } else {
        setShuffledOptions([]);
    }
  }, [currentQuestion]);
  
  const progress = useMemo(() => ((currentQuestionIndex) / shuffledQuestions.length) * 100, [currentQuestionIndex, shuffledQuestions.length]);
  const selectedAnswer = userAnswers[currentQuestionIndex];
  const isAnswerRevealed = revealedAnswers.has(currentQuestionIndex);
  const hasAnswer = typeof selectedAnswer === 'string' ? selectedAnswer.trim() !== '' : selectedAnswer !== undefined;

  const handleAnswerChange = (value: string) => {
    if (isAnswerRevealed) return;

    let answer: UserAnswers[number];
    if (currentQuestion.type === 'multiple-choice') {
      answer = parseInt(value, 10);
    } else if (currentQuestion.type === 'true-false') {
      answer = value === 'true';
    } else {
      answer = value;
    }

    setUserAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: answer,
    }));
  };

  const goToNext = () => {
    if (!isAnswerRevealed) {
      if (!hasAnswer) return;
      setRevealedAnswers(prev => new Set(prev).add(currentQuestionIndex));
    } else {
      if (currentQuestionIndex < shuffledQuestions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else if (practice) {
        setPracticeScore(shuffledQuestions.length - missedQuestions(shuffledQuestions, userAnswers).length);
      } else {
        localStorage.removeItem(progressKey(quiz.id));
        localStorage.setItem(`quiz_answers_${quiz.id}`, JSON.stringify(userAnswers));
        localStorage.setItem(`quiz_questions_${quiz.id}`, JSON.stringify(shuffledQuestions));
        router.push(`/quiz/${quiz.id}/results`);
      }
    }
  };

  const goToPrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleUsernameSubmit = () => {
    if (username.trim()) {
      localStorage.setItem(`quiz_username_${quiz.id}`, username.trim());
      localStorage.setItem(`quiz_startTime_${quiz.id}`, String(Date.now()));
      setIsUsernamePromptOpen(false);
    }
  };

  if (isLoading || !currentQuestion) {
    return (
        <Card className="w-full max-w-2xl">
            <CardHeader>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </CardContent>
        </Card>
    );
  }

  if (practiceScore !== null) {
    const missed = missedQuestions(shuffledQuestions, userAnswers);
    return (
      <Card className="w-full max-w-2xl text-center">
        <CardHeader>
          <CardTitle className="font-headline">Practice Complete</CardTitle>
          <CardDescription>
            You got {practiceScore} out of {shuffledQuestions.length} right. Practice scores are not added to the leaderboard.
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-wrap justify-center gap-2">
          {missed.length > 0 && (
            <Button onClick={() => restartPractice(missed)}>Retry Missed ({missed.length})</Button>
          )}
          <Button variant="secondary" asChild>
            <Link href={`/quiz/${quiz.id}`}>Take Full Quiz</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/quizzes">All Quizzes</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <>
      <AlertDialog open={isUsernamePromptOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Enter Your Name</AlertDialogTitle>
            <AlertDialogDescription>
              Your name will be displayed on the leaderboard.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <Input
              placeholder="Your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleUsernameSubmit();
                }
              }}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleUsernameSubmit} disabled={!username.trim()}>
              Start Quiz
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex justify-between items-start mb-2">
              <div>
                  <CardTitle className="mb-1 font-headline">{quiz.title}</CardTitle>
                  <CardDescription>{practice && 'Practice: '}Question {currentQuestionIndex + 1} of {shuffledQuestions.length}</CardDescription>
              </div>
          </div>
          <Progress value={progress} className="w-full" />
        </CardHeader>
        <CardContent className="min-h-[250px]">
          <h2 className="text-lg font-semibold mb-4 break-words">{currentQuestion.question}</h2>
          {currentQuestion.type === 'multiple-choice' && (
            <RadioGroup onValueChange={handleAnswerChange} value={selectedAnswer !== undefined ? String(selectedAnswer) : ''} className="space-y-2" disabled={isAnswerRevealed}>
              {shuffledOptions.map((option) => {
                   const isCorrect = option.originalIndex === currentQuestion.correctAnswerIndex;
                   const isUserSelection = selectedAnswer === option.originalIndex;
                   return (
                      <Label 
                          key={option.originalIndex} 
                          htmlFor={`option-${option.originalIndex}`} 
                          className={cn("flex items-center space-x-3 p-3 rounded-md border transition-colors",
                              !isAnswerRevealed && "cursor-pointer has-[div>button[data-state=checked]]:bg-accent has-[div>button[data-state=checked]]:border-primary",
                              isAnswerRevealed && "cursor-default",
                              isAnswerRevealed && isCorrect && "border-green-400 bg-green-100 text-green-900 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200",
                              isAnswerRevealed && isUserSelection && !isCorrect && "border-red-400 bg-red-100 text-red-900 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200",
                              isAnswerRevealed && !isUserSelection && !isCorrect && "opacity-60"
                          )}
                      >
                          <RadioGroupItem value={String(option.originalIndex)} id={`option-${option.originalIndex}`} />
                          <span>{option.text}</span>
                          {isAnswerRevealed && isCorrect && <CheckCircle2 className="ml-auto h-5 w-5 text-green-600 dark:text-green-500" />}
                          {isAnswerRevealed && isUserSelection && !isCorrect && <XCircle className="ml-auto h-5 w-5 text-red-600 dark:text-red-500" />}
                      </Label>
                   )
              })}
            </RadioGroup>
          )}
          {currentQuestion.type === 'true-false' && (() => {
              const userAnswer = selectedAnswer;
              const isTrueCorrect = currentQuestion.correctAnswer === true;
              const isFalseCorrect = currentQuestion.correctAnswer === false;
              const isTrueSelected = userAnswer === true;
              const isFalseSelected = userAnswer === false;

              return (
                <RadioGroup onValueChange={handleAnswerChange} value={selectedAnswer !== undefined ? String(selectedAnswer) : ''} className="space-y-2" disabled={isAnswerRevealed}>
                  <Label htmlFor="option-true" className={cn("flex items-center space-x-3 p-3 rounded-md border transition-colors",
                    !isAnswerRevealed && "cursor-pointer has-[div>button[data-state=checked]]:bg-accent has-[div>button[data-state=checked]]:border-primary",
                    isAnswerRevealed && "cursor-default",
                    isAnswerRevealed && isTrueCorrect && "border-green-400 bg-green-100 text-green-900 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200",
                    isAnswerRevealed && isTrueSelected && !isTrueCorrect && "border-red-400 bg-red-100 text-red-900 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200",
                    isAnswerRevealed && !isTrueSelected && !isTrueCorrect && "opacity-60"
                  )}>
                    <RadioGroupItem value="true" id="option-true" />
                    <span>True</span>
                    {isAnswerRevealed && isTrueCorrect && <CheckCircle2 className="ml-auto h-5 w-5 text-green-600 dark:text-green-500" />}
                    {isAnswerRevealed && isTrueSelected && !isTrueCorrect && <XCircle className="ml-auto h-5 w-5 text-red-600 dark:text-red-500" />}
                  </Label>
                  <Label htmlFor="option-false" className={cn("flex items-center space-x-3 p-3 rounded-md border transition-colors",
                    !isAnswerRevealed && "cursor-pointer has-[div>button[data-state=checked]]:bg-accent has-[div>button[data-state=checked]]:border-primary",
                    isAnswerRevealed && "cursor-default",
                    isAnswerRevealed && isFalseCorrect && "border-green-400 bg-green-100 text-green-900 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200",
                    isAnswerRevealed && isFalseSelected && !isFalseCorrect && "border-red-400 bg-red-100 text-red-900 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200",
                    isAnswerRevealed && !isFalseSelected && !isFalseCorrect && "opacity-60"
                  )}>
                    <RadioGroupItem value="false" id="option-false" />
                    <span>False</span>
                    {isAnswerRevealed && isFalseCorrect && <CheckCircle2 className="ml-auto h-5 w-5 text-green-600 dark:text-green-500" />}
                    {isAnswerRevealed && isFalseSelected && !isFalseCorrect && <XCircle className="ml-auto h-5 w-5 text-red-600 dark:text-red-500" />}
                  </Label>
                </RadioGroup>
              );
          })()}
          {currentQuestion.type === 'identification' && (
            <div className="space-y-3">
              <Input
                // A new key per question moves the cursor into the box each time.
                key={currentQuestionIndex}
                autoFocus
                aria-label="Your answer"
                placeholder="Type your answer"
                autoComplete="off"
                value={typeof selectedAnswer === 'string' ? selectedAnswer : ''}
                onChange={(e) => handleAnswerChange(e.target.value)}
                onKeyDown={(e) => {
                  // Enter checks the answer. Moving on still takes a click, so the result is not skipped.
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing && !isAnswerRevealed) goToNext();
                }}
                readOnly={isAnswerRevealed}
              />
              {isAnswerRevealed && (isCorrectAnswer(currentQuestion, selectedAnswer) ? (
                <p role="status" className="flex items-center gap-2 font-medium text-green-700 dark:text-green-500">
                  <CheckCircle2 className="h-5 w-5 shrink-0" /> Correct!
                </p>
              ) : (
                <p role="status" className="flex items-start gap-2 font-medium text-red-700 dark:text-red-500">
                  <XCircle className="h-5 w-5 shrink-0" />
                  <span className="break-words">Not quite. Correct answer: {correctAnswerText(currentQuestion)}</span>
                </p>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={goToPrevious} disabled={currentQuestionIndex === 0}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
          </Button>
          <Button onClick={goToNext} disabled={!hasAnswer}>
            {isAnswerRevealed 
              ? (currentQuestionIndex === shuffledQuestions.length - 1 ? 'Finish' : 'Next')
              : 'Check Answer'
            }
            {isAnswerRevealed && currentQuestionIndex < shuffledQuestions.length - 1 && <ArrowRight className="ml-2 h-4 w-4" />}
          </Button>
        </CardFooter>
      </Card>
    </>
  );
}
