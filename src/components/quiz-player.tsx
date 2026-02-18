'use client';

import type { Quiz, Question, UserAnswers } from '@/lib/types';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ArrowRight, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';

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

  useEffect(() => {
    // Shuffle questions once on mount for a varied experience
    setShuffledQuestions([...questions].sort(() => Math.random() - 0.5));
  }, [questions]);

  const currentQuestion = useMemo(() => shuffledQuestions[currentQuestionIndex], [currentQuestionIndex, shuffledQuestions]);
  const progress = useMemo(() => ((currentQuestionIndex) / shuffledQuestions.length) * 100, [currentQuestionIndex, shuffledQuestions.length]);
  const selectedAnswer = userAnswers[currentQuestionIndex];
  const isAnswerRevealed = revealedAnswers.has(currentQuestionIndex);

  const handleAnswerChange = (value: string) => {
    if (isAnswerRevealed) return; // Don't allow changing answer after reveal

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

  if (shuffledQuestions.length === 0) {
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
          <RadioGroup onValueChange={handleAnswerChange} value={selectedAnswer !== undefined ? String(selectedAnswer) : ''} className="space-y-2">
            {currentQuestion.options.map((option, index) => {
                 const isCorrect = index === currentQuestion.correctAnswerIndex;
                 const isUserSelection = selectedAnswer === index;
                 return (
                    <Label 
                        key={index} 
                        htmlFor={`option-${index}`} 
                        className={cn("flex items-center space-x-3 p-3 rounded-md border cursor-pointer transition-colors",
                            !isAnswerRevealed && "has-[div>button[data-state=checked]]:bg-accent has-[div>button[data-state=checked]]:border-primary",
                            isAnswerRevealed && isCorrect && "border-green-400 bg-green-100 text-green-900 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200",
                            isAnswerRevealed && isUserSelection && !isCorrect && "border-red-400 bg-red-100 text-red-900 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200",
                            isAnswerRevealed && !isUserSelection && !isCorrect && "opacity-60"
                        )}
                    >
                        <RadioGroupItem value={String(index)} id={`option-${index}`} disabled={isAnswerRevealed}/>
                        <span>{option}</span>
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
              <RadioGroup onValueChange={handleAnswerChange} value={selectedAnswer !== undefined ? String(selectedAnswer) : ''} className="space-y-2">
                <Label htmlFor="option-true" className={cn("flex items-center space-x-3 p-3 rounded-md border cursor-pointer transition-colors",
                  !isAnswerRevealed && "has-[div>button[data-state=checked]]:bg-accent has-[div>button[data-state=checked]]:border-primary",
                  isAnswerRevealed && isTrueCorrect && "border-green-400 bg-green-100 text-green-900 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200",
                  isAnswerRevealed && isTrueSelected && !isTrueCorrect && "border-red-400 bg-red-100 text-red-900 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200",
                  isAnswerRevealed && !isTrueSelected && !isTrueCorrect && "opacity-60"
                )}>
                  <RadioGroupItem value="true" id="option-true" disabled={isAnswerRevealed}/>
                  <span>True</span>
                  {isAnswerRevealed && isTrueCorrect && <CheckCircle2 className="ml-auto h-5 w-5 text-green-600 dark:text-green-500" />}
                  {isAnswerRevealed && isTrueSelected && !isTrueCorrect && <XCircle className="ml-auto h-5 w-5 text-red-600 dark:text-red-500" />}
                </Label>
                <Label htmlFor="option-false" className={cn("flex items-center space-x-3 p-3 rounded-md border cursor-pointer transition-colors",
                  !isAnswerRevealed && "has-[div>button[data-state=checked]]:bg-accent has-[div>button[data-state=checked]]:border-primary",
                  isAnswerRevealed && isFalseCorrect && "border-green-400 bg-green-100 text-green-900 dark:border-green-700 dark:bg-green-900/30 dark:text-green-200",
                  isAnswerRevealed && isFalseSelected && !isFalseCorrect && "border-red-400 bg-red-100 text-red-900 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200",
                  isAnswerRevealed && !isFalseSelected && !isFalseCorrect && "opacity-60"
                )}>
                  <RadioGroupItem value="false" id="option-false" disabled={isAnswerRevealed}/>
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
          {currentQuestionIndex === shuffledQuestions.length - 1 ? (isAnswerRevealed ? 'Finish' : 'Next') : 'Next'}
          {currentQuestionIndex < shuffledQuestions.length - 1 && !isAnswerRevealed && <ArrowRight className="ml-2 h-4 w-4" />}
           {currentQuestionIndex < shuffledQuestions.length - 1 && isAnswerRevealed && <ArrowRight className="ml-2 h-4 w-4" />}
        </Button>
      </CardFooter>
    </Card>
  );
}
