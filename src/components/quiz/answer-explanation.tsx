import { Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Why an answer is correct. Shows nothing for questions without an explanation. */
export function AnswerExplanation({ text, className }: { text?: string; className?: string }) {
  if (!text) return null;

  return (
    <div className={cn('flex gap-2 rounded-md border border-l-4 border-l-primary p-3 text-sm', className)}>
      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <p className="whitespace-pre-line break-words">
        <span className="font-semibold">Why: </span>
        {text}
      </p>
    </div>
  );
}
