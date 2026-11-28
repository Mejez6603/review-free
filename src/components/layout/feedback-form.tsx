'use client';

import { useState, type FormEvent } from 'react';
import { Bug, CheckCircle2, Lightbulb, Loader2, MessageSquare, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { sendErrorText, sendToOwner, type SendResult } from '@/lib/feedback/web3forms';

const MAX_MESSAGE_LENGTH = 1000;

const TYPES = [
  { label: 'Bug', icon: Bug, placeholder: 'What happened? Which page or quiz?' },
  { label: 'Suggestion', icon: Lightbulb, placeholder: 'What would make Review Free better?' },
  { label: 'Message', icon: MessageSquare, placeholder: 'Write your message.' },
] as const;

type Status = 'idle' | 'sending' | SendResult;

export function FeedbackForm() {
  const [type, setType] = useState<(typeof TYPES)[number]>(TYPES[0]);
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  // Hidden from people. Only automated spam programs tick it.
  const [isBot, setIsBot] = useState(false);

  const isSending = status === 'sending';

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim() || isSending) return;
    setStatus('sending');

    const result = await sendToOwner({
      subject: `[Review Free] ${type.label}`,
      message: message.trim(),
      name,
      email,
      botcheck: isBot,
    });
    if (result === 'sent') setMessage('');
    setStatus(result);
  };

  if (status === 'sent') {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-8 text-center">
        <CheckCircle2 className="h-10 w-10 text-primary" aria-hidden="true" />
        <p className="font-headline text-lg font-bold">Thank you!</p>
        <p className="text-sm text-muted-foreground">Your feedback was sent.</p>
        <Button type="button" variant="outline" onClick={() => setStatus('idle')}>Send another</Button>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="space-y-4">
      <p className="text-sm text-muted-foreground">Found a bug or have an idea? Tell us.</p>

      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Type of feedback">
        {TYPES.map(item => (
          <Button
            key={item.label}
            type="button"
            variant={type.label === item.label ? 'default' : 'outline'}
            aria-pressed={type.label === item.label}
            onClick={() => setType(item)}
            disabled={isSending}
            className="h-auto flex-col gap-1 py-2 text-xs sm:text-sm"
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <Label htmlFor="feedback-name" className="sr-only">Your name (optional)</Label>
          <Input
            id="feedback-name"
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder="Name (optional)"
            autoComplete="name"
            maxLength={60}
            disabled={isSending}
          />
        </div>
        <div>
          <Label htmlFor="feedback-email" className="sr-only">Your email (optional)</Label>
          <Input
            id="feedback-email"
            type="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            placeholder="Email (optional)"
            autoComplete="email"
            maxLength={120}
            disabled={isSending}
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="feedback-message" className="sr-only">Your message</Label>
        <Textarea
          id="feedback-message"
          value={message}
          onChange={event => {
            setMessage(event.target.value);
            if (status !== 'sending') setStatus('idle');
          }}
          placeholder={type.placeholder}
          maxLength={MAX_MESSAGE_LENGTH}
          rows={5}
          disabled={isSending}
        />
        <p className="text-right text-xs text-muted-foreground">{message.length}/{MAX_MESSAGE_LENGTH}</p>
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

      <Button type="submit" className="w-full" disabled={!message.trim() || isSending}>
        {isSending
          ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</>
          : <><Send className="mr-2 h-4 w-4" />Send feedback</>}
      </Button>

      <p className="text-xs text-muted-foreground">
        Sent through Web3Forms. Add your email only if you want a reply. Don&apos;t include passwords.
      </p>
    </form>
  );
}
