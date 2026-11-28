'use client';

// The second mascot team, on the leaderboard page. Same design as the main team.
import { MascotStage, roundedBox, type MascotSpec } from '@/components/illustrations/mascot-stage';

const WHITE = '#FFFFFF';
const DARK = '#1F2937';

// Drawn from back to front.
const TEAM: MascotSpec[] = [
  {
    name: 'Plum',
    body: 'M 116 30 L 214 30 Q 222 30 224 38 L 248 122 Q 250 130 242 130 L 88 130 Q 80 130 82 122 L 106 38 Q 108 30 116 30 Z',
    colors: ['#E879F9', '#9333EA'],
    ink: WHITE,
    face: { x: 166, y: 62, gap: 32, eye: 7.5 },
    top: 30,
    lines: ["Who's on top?", 'Aim high!', 'Go for it!'],
  },
  {
    name: 'Leaf',
    body: roundedBox(130, 100, 94, 90, 20),
    colors: ['#BEF264', '#65A30D'],
    ink: DARK,
    face: { x: 182, y: 135, gap: 29, eye: 7 },
    top: 100,
    lines: ['Great scores!', 'So close!', 'Try again!'],
  },
  {
    name: 'Teal',
    body: 'M 42 164 Q 28 164 34 151 L 79 54 Q 90 34 101 54 L 146 151 Q 152 164 138 164 Z',
    colors: ['#5EEAD4', '#0D9488'],
    ink: DARK,
    face: { x: 90, y: 112, gap: 27, eye: 7 },
    top: 44,
    lines: ['Race you!', 'Be quick!', 'Well done!'],
  },
  {
    name: 'Sunny',
    body: roundedBox(48, 170, 164, 54, 27),
    colors: ['#FEF08A', '#EAB308'],
    ink: DARK,
    face: { x: 130, y: 190, gap: 34, eye: 6.5 },
    top: 170,
    lines: ['Your turn!', 'Join the board!', 'Yay!'],
  },
];

export function LeaderboardMascots() {
  return (
    <div className="w-full">
      <MascotStage mascots={TEAM} viewBox="18 -8 244 246" floor={{ x: 132, y: 228, width: 200 }} />
    </div>
  );
}
