'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Flag, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { sendErrorText, sendToOwner, type SendResult } from '@/lib/feedback/web3forms';
import { correctAnswerText } from '@/lib/quiz/scoring';
import type { Question } from '@/lib/quiz/types';

const REASONS = ['Wrong answer', 'Unclear or typo', 'Other'] as const;
const MAX_DETAILS_LENGTH = 500;

type Props = {
  quizId: string;
  quizTitle: string;
  question: Question;
};

type Status = 'idle' | 'sending' | SendResult;

/** Lets a player tell the site owner that a question looks wrong. Nothing is saved in the database. */
export function ReportQuestionButton(props: Props) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground">
          <Flag className="mr-2 h-4 w-4" />
          Report this question
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>Report this question</DialogTitle>
          <DialogDescription className="break-words">{props.question.question}</DialogDescription>
        </DialogHeader>
        {/* The form is created each time the window opens, so it always starts empty. */}
        <ReportForm {...props} />
      </DialogContent>
    </Dialog>
  );
}

function ReportForm({ quizId, quizTitle, question }: Props) {
  const [reason, setReason] = useState<(typeof REASONS)[number]>(REASONS[0]);
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [isBot, setIsBot] = useState(false);

  const isSending = status === 'sending';

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (isSending) return;
    setStatus('sending');

    const result = await sendToOwner({
      subject: `[Review Free] Question report: ${reason}`,
      message: details.trim() || 'No extra details were given.',
      email,
      botcheck: isBot,
      details: {
        reason,
        quiz: quizTitle,
        quiz_link: `${window.location.origin}/quiz/${quizId}`,
        question: question.question,
        ...(question.type === 'multiple-choice' && { choices: question.options.join(' / ') }),
        marked_answer: correctAnswerText(question),
      },
    });
    setStatus(result);
  };

  if (status === 'sent') {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-4 text-center">
        <CheckCircle2 className="h-10 w-10 text-primary" aria-hidden="true" />
        <p className="font-headline text-lg font-bold">Thank you!</p>
        <p className="text-sm text-muted-foreground">Your report was sent.</p>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="What is wrong?">
        {REASONS.map(item => (
          <Button
            key={item}
            type="button"
            size="sm"
            variant={reason === item ? 'default' : 'outline'}
            aria-pressed={reason === item}
            onClick={() => setReason(item)}
            disabled={isSending}
          >
            {item}
          </Button>
        ))}
      </div>

      <div className="space-y-1">
        <Label htmlFor="report-details">Details (optional)</Label>
        <Textarea
          id="report-details"
          value={details}
          onChange={event => setDetails(event.target.value)}
          placeholder="What should be fixed? A source helps."
          maxLength={MAX_DETAILS_LENGTH}
          rows={3}
          disabled={isSending}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="report-email">Email (optional, if you want a reply)</Label>
        <Input
          id="report-email"
          type="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          autoComplete="email"
          maxLength={120}
          disabled={isSending}
        />
      </div>

      <input
        type="checkbox"
        name="botcheck"
        checked={isBot}
        onChange={event => setIsBot(event.target.checked)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {(status === 'failed' || status === 'rate-limited') && (
        <p role="alert" className="text-sm text-destructive">{sendErrorText(status)}</p>
      )}

      <Button type="submit" className="w-full" disabled={isSending}>
        {isSending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</> : 'Send report'}
      </Button>

      <p className="text-xs text-muted-foreground">
        Sends the quiz title and this question with its answer through Web3Forms.
      </p>
    </form>
  );
}
