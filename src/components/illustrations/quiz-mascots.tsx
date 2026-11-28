'use client';

// Mascots that react while taking a quiz and when it ends.
import { MascotCharacters } from '@/components/illustrations/mascot-characters';
import { MascotStage, roundedBox, type MascotSpec } from '@/components/illustrations/mascot-stage';
import { cn } from '@/lib/utils';

// One small buddy per question, in turn.
const face = { x: 40, y: 38, gap: 24, eye: 7 };
const BUDDIES: MascotSpec[] = [
  { name: 'Violet', body: roundedBox(12, 10, 56, 64, 16), colors: ['#A78BFA', '#6D28D9'], ink: '#FFFFFF', face, top: 10, lines: [] },
  { name: 'Orange', body: 'M 4 68 A 36 46 0 0 1 76 68 Q 76 74 70 74 L 10 74 Q 4 74 4 68 Z', colors: ['#FDBA74', '#EA580C'], ink: '#1F2937', face: { ...face, y: 46 }, top: 22, lines: [] },
  { name: 'Blue', body: roundedBox(14, 10, 52, 64, 16), colors: ['#60A5FA', '#1D4ED8'], ink: '#FFFFFF', face, top: 10, lines: [] },
  { name: 'Lime', body: 'M 7 41 a 33 33 0 1 0 66 0 a 33 33 0 1 0 -66 0 Z', colors: ['#ECFCCB', '#BEF264'], ink: '#1F2937', face, top: 8, lines: [] },
];

const RIGHT = ['Nice one!', 'Correct!', 'You got it!', 'Great work!'];
const WRONG = ['Good try!', 'Almost! Keep going.', 'Now you know!', "Don't give up!"];

/** `correct` is left out until the answer is checked. */
export function QuizBuddy({ questionNumber, correct, className }: { questionNumber: number; correct?: boolean; className?: string }) {
  const buddy = BUDDIES[questionNumber % BUDDIES.length];
  const message = correct === undefined ? '' : (correct ? RIGHT : WRONG)[questionNumber % RIGHT.length];

  return (
    <div className={cn('flex min-w-0 items-center gap-2', className)}>
      <div className="h-14 w-14 shrink-0">
        <MascotStage
          // A new picture for each result, so the hop plays again.
          key={`${questionNumber}-${correct}`}
          mascots={[buddy]}
          viewBox="0 0 80 80"
          mood={correct === undefined ? 'smile' : correct ? 'happy' : 'cheer-up'}
          celebrate={correct === true}
          interactive={false}
        />
      </div>
      <p aria-live="polite" className="min-w-0 text-sm font-semibold">{message}</p>
    </div>
  );
}

function verdict(percent: number): string {
  if (percent === 100) return 'Perfect score!';
  if (percent >= 75) return 'Great job!';
  if (percent >= 50) return 'Good work! Keep going.';
  return "Every try helps. Let's review!";
}

/** The whole team reacts to a final score. */
export function MascotCheer({ score, total }: { score: number; total: number }) {
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  const great = percent >= 75;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Only the width is set, so the picture takes the height it needs. */}
      <div className="w-40">
        <MascotCharacters mood={great ? 'happy' : percent >= 50 ? 'smile' : 'cheer-up'} celebrate={great} />
      </div>
      <p className="font-headline text-lg font-bold">{verdict(percent)}</p>
    </div>
  );
}
