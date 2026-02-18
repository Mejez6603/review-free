'use client';

import type { Quiz, Question, UserAnswers } from '@/lib/types';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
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
};

export function QuizPlayer({ quiz, questions }: QuizPlayerProps) {
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);
  const [revealedAnswers, setRevealedAnswers] = useState(new Set<number>());
  const [shuffledOptions, setShuffledOptions] = useState<{ text: string, originalIndex: number }[]>([]);

  const [username, setUsername] = useState('');
  const [isUsernamePromptOpen, setIsUsernamePromptOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUsername = localStorage.getItem(`quiz_username_${quiz.id}`);
    if (storedUsername) {
      setUsername(storedUsername);
    } else {
      setIsUsernamePromptOpen(true);
    }
    setShuffledQuestions([...questions].sort(() => Math.random() - 0.5));
    setIsLoading(false);
  }, [quiz.id, questions]);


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

  const handleAnswerChange = (value: string) => {
    if (isAnswerRevealed) return;

    let answer: number | boolean;
    if (currentQuestion.type === 'multiple-choice') {
      answer = parseInt(value, 10);
    } else {
      answer = value === 'true';
    }

    setUserAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: answer,
    }));
  };

  const goToNext = () => {
    if (!isAnswerRevealed) {
      if (selectedAnswer === undefined) return;
      setRevealedAnswers(prev => new Set(prev).add(currentQuestionIndex));
    } else {
      if (currentQuestionIndex < shuffledQuestions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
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
                  <CardDescription>Question {currentQuestionIndex + 1} of {shuffledQuestions.length}</CardDescription>
              </div>
          </div>
          <Progress value={progress} className="w-full" />
        </CardHeader>
        <CardContent className="min-h-[250px]">
          <h2 className="text-lg font-semibold mb-4">{currentQuestion.question}</h2>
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
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" onClick={goToPrevious} disabled={currentQuestionIndex === 0}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
          </Button>
          <Button onClick={goToNext} disabled={selectedAnswer === undefined}>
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
