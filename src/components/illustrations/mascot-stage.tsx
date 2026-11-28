'use client';

// The shared mascot design. Every mascot on the website is drawn here, so a change to
// faces, shading or reactions applies to all of them. The shapes and colours of each
// group are lists of MascotSpec (see mascot-characters.tsx).
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';

export type Mood = 'smile' | 'happy' | 'wink' | 'surprised' | 'cheer-up';
export type Move = 'none' | 'jump' | 'wiggle' | 'celebrate';

export type MascotSpec = {
  /** Also used by screen readers: "Say hi to Violet". */
  name: string;
  /** The body outline, as an SVG path. */
  body: string;
  /** Body colour: lighter at the top, darker at the bottom. */
  colors: [string, string];
  /** Colour of the mouth and closed eyes. Use a light colour on dark bodies. */
  ink: string;
  /** x, y: the point between the eyes. gap: distance between them. eye: eye size. */
  face: { x: number; y: number; gap: number; eye: number };
  /** The highest point of the body, where the speech bubble goes. */
  top: number;
  /** What the mascot says when tapped, one line per tap. */
  lines: string[];
};

const PUPIL = '#111827';
const BUBBLE_MS = 1800;

// Each tap uses the next reaction.
const REACTIONS: { mood: Mood; move: Move }[] = [
  { mood: 'happy', move: 'jump' },
  { mood: 'wink', move: 'wiggle' },
  { mood: 'surprised', move: 'jump' },
];

/** Blinks both eyes together, every few seconds. */
function useBlink() {
  const [blinking, setBlinking] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wait = () => {
      timer = setTimeout(() => {
        setBlinking(true);
        timer = setTimeout(() => {
          setBlinking(false);
          wait();
        }, 140);
      }, 2000 + Math.random() * 5000);
    };
    wait();
    return () => clearTimeout(timer);
  }, []);
  return blinking;
}

function Eye({ x, y, r, ink, shape }: { x: number; y: number; r: number; ink: string; shape: 'open' | 'wide' | 'closed' | 'arc' }) {
  const line = { stroke: ink, strokeWidth: r * 0.45, strokeLinecap: 'round' as const, fill: 'none' };
  if (shape === 'closed') return <path d={`M ${x - r} ${y} h ${r * 2}`} {...line} />;
  if (shape === 'arc') return <path d={`M ${x - r} ${y + r * 0.35} Q ${x} ${y - r * 1.1} ${x + r} ${y + r * 0.35}`} {...line} />;

  const size = shape === 'wide' ? r * 1.15 : r;
  return (
    <>
      <circle cx={x} cy={y} r={size} fill="#fff" />
      {/* The pupil looks toward the pointer. */}
      <g className="mascot-pupil">
        <circle cx={x} cy={y} r={r * 0.58} fill={PUPIL} />
        <circle cx={x + r * 0.2} cy={y - r * 0.22} r={r * 0.2} fill="#fff" />
      </g>
    </>
  );
}

function Mouth({ x, y, w, ink, mood }: { x: number; y: number; w: number; ink: string; mood: Mood }) {
  const line = { stroke: ink, strokeWidth: Math.max(2, w * 0.14), strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'surprised') return <ellipse cx={x} cy={y + w * 0.25} rx={w * 0.24} ry={w * 0.32} fill="#4C0519" />;
  if (mood === 'happy') {
    return (
      <>
        <path d={`M ${x - w * 0.6} ${y} Q ${x} ${y + w * 1.35} ${x + w * 0.6} ${y} Z`} fill="#4C0519" />
        <path d={`M ${x - w * 0.26} ${y + w * 0.5} Q ${x} ${y + w * 0.3} ${x + w * 0.26} ${y + w * 0.5} Q ${x} ${y + w * 0.78} ${x - w * 0.26} ${y + w * 0.5} Z`} fill="#FB7185" />
      </>
    );
  }
  const depth = mood === 'cheer-up' ? 0.4 : 0.7;
  return <path d={`M ${x - w / 2} ${y + w * 0.1} Q ${x} ${y + w * depth} ${x + w / 2} ${y + w * 0.1}`} {...line} />;
}

function Face({ spec, mood }: { spec: MascotSpec; mood: Mood }) {
  const blinking = useBlink();
  const { x, y, gap, eye } = spec.face;
  const left = x - gap / 2;
  const right = x + gap / 2;
  const open = blinking ? 'closed' : mood === 'surprised' ? 'wide' : 'open';

  return (
    <g className="mascot-face">
      <ellipse cx={left - eye * 0.7} cy={y + eye * 1.7} rx={eye * 0.9} ry={eye * 0.5} fill="#F43F5E" opacity="0.4" />
      <ellipse cx={right + eye * 0.7} cy={y + eye * 1.7} rx={eye * 0.9} ry={eye * 0.5} fill="#F43F5E" opacity="0.4" />
      <Eye x={left} y={y} r={eye} ink={spec.ink} shape={mood === 'happy' ? 'arc' : open} />
      <Eye x={right} y={y} r={eye} ink={spec.ink} shape={mood === 'happy' || mood === 'wink' ? 'arc' : open} />
      {/* Raised eyebrows give the encouraging look. */}
      {mood === 'cheer-up' && [left, right].map((cx, side) => (
        <path
          key={cx}
          d={`M ${cx - eye} ${y - eye * (side === 0 ? 1.45 : 1.85)} L ${cx + eye} ${y - eye * (side === 0 ? 1.85 : 1.45)}`}
          stroke={spec.ink}
          strokeWidth={eye * 0.35}
          strokeLinecap="round"
        />
      ))}
      <Mouth x={x} y={y + eye * 1.75} w={Math.max(14, eye * 2.5)} ink={spec.ink} mood={mood} />
    </g>
  );
}

function SpeechBubble({ spec, text, view }: { spec: MascotSpec; text: string; view: number[] }) {
  const [viewX, viewY, viewWidth] = view;
  const width = text.length * 5.6 + 18;
  const height = 21;
  // Keep the whole bubble inside the picture.
  const x = Math.min(Math.max(spec.face.x - width / 2, viewX + 2), viewX + viewWidth - width - 2);
  const y = Math.max(spec.top - height - 8, viewY + 2);

  return (
    <g className="mascot-bubble" pointerEvents="none">
      <path d={`M ${spec.face.x - 5} ${y + height - 1} l 5 7 l 5 -7 Z`} fill="#fff" />
      <rect x={x} y={y} width={width} height={height} rx={10} fill="#fff" stroke="#CBD5E1" />
      <text x={x + width / 2} y={y + 14.5} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1F2937">{text}</text>
    </g>
  );
}

type StageProps = {
  mascots: MascotSpec[];
  viewBox: string;
  /** The height of the floor, for the shadow under the group. */
  floor?: { x: number; y: number; width: number };
  /** Sets everyone's face, for example after a good score. */
  mood?: Mood;
  /** Everyone hops a few times when the picture appears. */
  celebrate?: boolean;
  /** Mascots can be hovered, tapped and clicked. */
  interactive?: boolean;
  className?: string;
};

export function MascotStage({ mascots, viewBox, floor, mood = 'smile', celebrate = false, interactive = true, className }: StageProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const taps = useRef<number[]>(mascots.map(() => 0));
  const [hovered, setHovered] = useState<number | null>(null);
  const [reaction, setReaction] = useState<{ index: number; tap: number } | null>(null);
  // Gradient names must be different for every picture on the page.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const view = viewBox.split(' ').map(Number);

  useEffect(() => () => clearTimeout(bubbleTimer.current), []);

  // Turn the eyes toward the mouse or finger.
  useEffect(() => {
    let frame = 0;
    const look = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        svgRef.current?.querySelectorAll<SVGGElement>('[data-mascot]').forEach(mascot => {
          const face = mascot.querySelector('.mascot-face');
          if (!face) return;
          const box = face.getBoundingClientRect();
          const dx = event.clientX - (box.left + box.width / 2);
          const dy = event.clientY - (box.top + box.height / 2);
          // Full turn once the pointer is a short distance away.
          const strength = Math.min(1, Math.hypot(dx, dy) / 120);
          const angle = Math.atan2(dy, dx);
          mascot.style.setProperty('--look-x', (Math.cos(angle) * strength).toFixed(3));
          mascot.style.setProperty('--look-y', (Math.sin(angle) * strength).toFixed(3));
        });
      });
    };
    window.addEventListener('pointermove', look);
    window.addEventListener('pointerdown', look);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', look);
      window.removeEventListener('pointerdown', look);
    };
  }, []);

  const react = (index: number) => {
    const tap = taps.current[index]++;
    setReaction({ index, tap });
    clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => setReaction(null), BUBBLE_MS);
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    react(index);
  };

  const talking = reaction && mascots[reaction.index];
  const said = talking ? talking.lines[reaction.tap % talking.lines.length] : '';

  return (
    <>
    <svg ref={svgRef} viewBox={viewBox} className={cn('h-full w-full overflow-visible', className)} aria-hidden={interactive ? undefined : true}>
      <defs>
        {mascots.map((mascot, index) => (
          <linearGradient key={mascot.name} id={`${id}-${index}`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor={mascot.colors[0]} />
            <stop offset="1" stopColor={mascot.colors[1]} />
          </linearGradient>
        ))}
      </defs>

      {floor && <ellipse cx={floor.x} cy={floor.y} rx={floor.width / 2} ry="7" fill="#000" opacity="0.14" />}

      {mascots.map((mascot, index) => {
        const active = reaction?.index === index ? REACTIONS[reaction.tap % REACTIONS.length] : null;
        const face: Mood = active?.mood ?? (hovered === index ? 'happy' : mood);
        const move: Move = active?.move ?? (celebrate ? 'celebrate' : 'none');

        return (
          <g
            key={mascot.name}
            data-mascot={mascot.name}
            className={cn(interactive && 'mascot-touchable')}
            {...(interactive && {
              role: 'button',
              tabIndex: 0,
              'aria-label': `Say hi to ${mascot.name}`,
              onClick: () => react(index),
              onKeyDown: (event: KeyboardEvent) => onKeyDown(event, index),
              onPointerEnter: () => setHovered(index),
              onPointerLeave: () => setHovered(current => (current === index ? null : current)),
            })}
          >
            {/* Separate layers, so appearing, reacting and breathing don't cancel each other. */}
            <g className="mascot-pop" style={{ animationDelay: `${index * 0.12}s` } as CSSProperties}>
              {/* A new key starts the movement again. */}
              <g key={active ? `tap-${reaction!.tap}` : move} className={`mascot-move-${move}`} style={move === 'celebrate' ? { animationDelay: `${0.5 + index * 0.12}s` } : undefined}>
                <g className="mascot-breathe" style={{ animationDelay: `${index * -0.8}s` }}>
                  <path d={mascot.body} fill={`url(#${id}-${index})`} stroke="#fff" strokeOpacity="0.28" strokeWidth="2" strokeLinejoin="round" />
                  <Face spec={mascot} mood={face} />
                </g>
              </g>
            </g>
          </g>
        );
      })}

      {talking && <SpeechBubble key={`${reaction.index}-${reaction.tap}`} spec={talking} text={said} view={view} />}
    </svg>
    {/* Reads the speech bubble aloud to screen reader users. */}
    {interactive && <p className="sr-only" role="status">{talking ? `${talking.name}: ${said}` : ''}</p>}
    </>
  );
}

/** A rectangle with rounded corners, as a path. */
export function roundedBox(x: number, y: number, width: number, height: number, radius: number): string {
  return `M ${x + radius} ${y} h ${width - radius * 2} a ${radius} ${radius} 0 0 1 ${radius} ${radius} v ${height - radius * 2} a ${radius} ${radius} 0 0 1 ${-radius} ${radius} h ${-(width - radius * 2)} a ${radius} ${radius} 0 0 1 ${-radius} ${-radius} v ${-(height - radius * 2)} a ${radius} ${radius} 0 0 1 ${radius} ${-radius} Z`;
}
