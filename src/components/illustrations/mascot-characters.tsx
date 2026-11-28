'use client';

// The main mascot team (home page, leaderboard page and quiz results).
import { MascotStage, roundedBox, type MascotSpec, type Mood } from '@/components/illustrations/mascot-stage';

const WHITE = '#FFFFFF';
const DARK = '#1F2937';

// Drawn from back to front.
export const TEAM: MascotSpec[] = [
  {
    name: 'Violet',
    body: roundedBox(80, 10, 90, 170, 18),
    colors: ['#A78BFA', '#6D28D9'],
    ink: WHITE,
    face: { x: 117, y: 38, gap: 28, eye: 8 },
    top: 10,
    lines: ['Hi there!', 'Ready to review?', 'You can do it!'],
  },
  {
    name: 'Blue',
    body: roundedBox(150, 52, 82, 160, 18),
    colors: ['#60A5FA', '#1D4ED8'],
    ink: WHITE,
    face: { x: 191, y: 82, gap: 27, eye: 7.5 },
    top: 52,
    lines: ['Pick a quiz!', 'Practice helps.', 'One more try?'],
  },
  {
    name: 'Orange',
    body: 'M 10 220 A 110 110 0 0 1 230 220 Q 230 226 224 226 L 16 226 Q 10 226 10 220 Z',
    colors: ['#FDBA74', '#EA580C'],
    ink: DARK,
    face: { x: 118, y: 168, gap: 56, eye: 9 },
    top: 110,
    lines: ['Hello, friend!', 'Keep going!', "Let's learn!"],
  },
  {
    name: 'Lime',
    body: 'M 182 196 a 37 37 0 1 0 74 0 a 37 37 0 1 0 -74 0 Z',
    colors: ['#ECFCCB', '#BEF264'],
    ink: DARK,
    face: { x: 219, y: 188, gap: 23, eye: 6 },
    top: 159,
    lines: ['Hey!', 'Boing!', 'Nice to see you!'],
  },
];

export const TEAM_VIEW = '2 -26 262 266';

export function MascotCharacters({ mood, celebrate, className }: { mood?: Mood; celebrate?: boolean; className?: string }) {
  return (
    <div className="w-full">
      <MascotStage
        mascots={TEAM}
        viewBox={TEAM_VIEW}
        floor={{ x: 133, y: 230, width: 250 }}
        mood={mood}
        celebrate={celebrate}
        className={className}
      />
    </div>
  );
}
