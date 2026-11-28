// Writes the MEJEZ STUDIO signature in one continuous stroke, then reveals the name.
// The finished logo is an image; the pen path decides when each part of its ink appears.
import { TEXT_BOX, TEXT_PATH } from '@/lib/splash/text-outline';

export const SIGNATURE_IMAGE = '/splash/signature.png';

// ===== Timing (seconds) =====
const START_DELAY = 0.15;
const DRAW_TIME = 1.7; // signature writing
const GAP = 0.1;
const WIPE_TIME = 0.55; // the name, left to right
export const ANIMATION_SECONDS = START_DELAY + DRAW_TIME + GAP + WIPE_TIME;

// ===== Pen path: [x, y, brush radius], in image pixels (888 x 888) =====
const PEN: [number, number, number][] = [
  // thin line up to the top of the first loop
  [278,385,4],[290,373,6],[310,354,7],[335,329,8],[362,299,9],[388,269,10],[408,241,12],[422,220,13],
  [429,207,15],[422,199,15],[411,196,15],[399,199,15],[385,212,15],
  // down the left side
  [367,231,16],[348,254,18],[328,282,19],[307,316,20],[285,355,22],[262,397,23],[240,441,24],
  [221,483,24],[206,523,24],[195,562,24],[190,594,24],
  // bottom-left corner, then up to the first hump
  [193,613,24],[202,624,24],[216,627,25],[238,620,26],[265,603,28],[300,575,28],[340,543,28],
  [380,513,28],[415,488,27],[440,470,26],[455,460,25],
  // down and through the "w"
  [462,465,19],[461,478,18],[458,498,19],[456,520,20],[461,539,21],[474,549,24],[489,545,26],
  [504,531,26],[524,509,26],[546,486,26],[562,475,25],[574,475,24],[581,486,23],[585,505,24],
  [592,521,25],[605,531,26],[621,527,27],[640,509,28],[661,479,28],[677,445,27],[684,408,26],
  // up and over the big loop
  [686,372,26],[682,342,26],[672,322,26],[656,310,26],[639,316,24],[617,334,21],
  // long flick down to the tail
  [588,364,18],[552,405,15],[516,449,13],[482,492,12],[450,533,12],[420,576,11],[390,622,10],
  [360,671,9],[333,718,8],[311,750,6],[297,774,5],[290,793,4],
];

// Beside the crossing, these areas hold only ink of the final downstroke,
// so the earlier strokes are not allowed to reveal them.
const LATE_ONLY =
  'M480,450 L520,420 L540,452 L518,471 L497,494 L477,517 L477,478 L479,462 Z ' +
  'M398,537 L436,510 L437,530 L444,553 L398,580 Z';
const FINAL_FROM = PEN.findIndex(p => p[0] === 639 && p[1] === 316);

// ===== Layout, in image pixels =====
const VIEW = { cx: 442, cy: 490, size: 800 }; // centre of the whole logo
const TEXT = { left: 124, width: 636, baseline: 732 };
const SIZE = 888;

type Sample = { x: number; y: number; r: number; t: number; final: boolean };
type InkPixel = { alphaIndex: number; alpha: number; t: number };

/** Smooths the pen path (Catmull-Rom), with a point about every `step` pixels. */
function spline(step: number): Sample[] {
  const out: Sample[] = [];
  for (let i = 0; i < PEN.length - 1; i++) {
    const p0 = PEN[Math.max(i - 1, 0)], p1 = PEN[i], p2 = PEN[i + 1], p3 = PEN[Math.min(i + 2, PEN.length - 1)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      const at = (k: 0 | 1) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3);
      out.push({ x: at(0), y: at(1), r: p1[2] + (p2[2] - p1[2]) * t, t: 0, final: i >= FINAL_FROM });
    }
  }
  const [x, y, r] = PEN[PEN.length - 1];
  out.push({ x, y, r, t: 0, final: true });
  return out;
}

/** Gives each point a time: slower in tight turns, faster on long strokes, like handwriting. */
function addTimes(samples: Sample[]) {
  let total = 0;
  for (let i = 1; i < samples.length; i++) {
    const a = samples[Math.max(i - 6, 0)], b = samples[i], c = samples[Math.min(i + 6, samples.length - 1)];
    let turn = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x);
    turn = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
    total += Math.hypot(b.x - samples[i - 1].x, b.y - samples[i - 1].y) * (1 + 0.9 * Math.min(turn, 1.4));
    b.t = total;
  }
  for (const sample of samples) sample.t /= total;
}

/** Finds the moment the pen first reaches every ink pixel. */
function buildTimeMap(ink: CanvasRenderingContext2D): InkPixel[] {
  const source = ink.getImageData(0, 0, SIZE, SIZE).data;
  const samples = spline(1);
  addTimes(samples);

  const first = new Float32Array(SIZE * SIZE).fill(Infinity);
  const near = new Float32Array(SIZE * SIZE).fill(Infinity);
  const nearTime = new Float32Array(SIZE * SIZE);
  const lateOnly = new Uint8Array(SIZE * SIZE);
  const lateArea = new Path2D(LATE_ONLY);
  for (let y = 400; y < 600; y++) {
    for (let x = 380; x < 540; x++) lateOnly[y * SIZE + x] = ink.isPointInPath(lateArea, x, y) ? 1 : 0;
  }

  for (const p of samples) {
    const reach = p.r + 14;
    for (let y = Math.max(0, Math.floor(p.y - reach)); y <= Math.min(SIZE - 1, Math.ceil(p.y + reach)); y++) {
      for (let x = Math.max(0, Math.floor(p.x - reach)); x <= Math.min(SIZE - 1, Math.ceil(p.x + reach)); x++) {
        const i = y * SIZE + x;
        if (lateOnly[i] && !p.final) continue;
        const distance = Math.hypot(x - p.x, y - p.y);
        if (distance <= p.r && p.t < first[i]) first[i] = p.t;
        if (distance - p.r < near[i]) { near[i] = distance - p.r; nearTime[i] = p.t; }
      }
    }
  }

  const pixels: InkPixel[] = [];
  for (let i = 0; i < SIZE * SIZE; i++) {
    const alpha = 255 - source[i * 4]; // The image is black on white: darker means more ink.
    if (alpha < 6) continue;
    // An edge pixel just outside the brush uses the closest pen point.
    const t = first[i] !== Infinity ? first[i] : near[i] !== Infinity ? nearTime[i] : 1;
    pixels.push({ alphaIndex: i * 4 + 3, alpha, t });
  }
  return pixels;
}

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeDraw = (p: number) => 0.55 * p + 0.45 * (p * p * (3 - 2 * p));
const easeWipe = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/**
 * Returns a function that draws the animation at a given time (in seconds) in black
 * on a transparent canvas. Returns null if the browser cannot draw it.
 */
export function createSignatureRenderer(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const inkLayer = document.createElement('canvas');
  inkLayer.width = inkLayer.height = SIZE;
  const textLayer = document.createElement('canvas');
  const screen = canvas.getContext('2d');
  const ink = inkLayer.getContext('2d', { willReadFrequently: true });
  const text = textLayer.getContext('2d');
  if (!screen || !ink || !text) return null;

  ink.drawImage(image, 0, 0, SIZE, SIZE);
  const pixels = buildTimeMap(ink);
  const inkData = ink.createImageData(SIZE, SIZE); // black, fully transparent
  const textOutline = new Path2D(TEXT_PATH);

  return (time: number) => {
    const side = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1)) || SIZE;
    if (canvas.width !== side) canvas.width = canvas.height = textLayer.width = textLayer.height = side;
    const scale = side / VIEW.size;
    const useLogoUnits = (c: CanvasRenderingContext2D) =>
      c.setTransform(scale, 0, 0, scale, side / 2 - VIEW.cx * scale, side / 2 - VIEW.cy * scale);

    screen.setTransform(1, 0, 0, 1, 0, 0);
    screen.clearRect(0, 0, side, side);

    const drawn = clamp((time - START_DELAY) / DRAW_TIME);
    if (drawn <= 0) return;
    const penTime = easeDraw(drawn);
    const softness = 0.004;
    for (const pixel of pixels) {
      inkData.data[pixel.alphaIndex] = drawn >= 1 ? pixel.alpha : pixel.alpha * clamp((penTime - pixel.t) / softness);
    }
    ink.putImageData(inkData, 0, 0);
    useLogoUnits(screen);
    screen.drawImage(inkLayer, 0, 0);

    const wiped = clamp((time - START_DELAY - DRAW_TIME - GAP) / WIPE_TIME);
    if (wiped <= 0) return;
    text.setTransform(1, 0, 0, 1, 0, 0);
    text.globalCompositeOperation = 'source-over';
    text.clearRect(0, 0, side, side);
    useLogoUnits(text);
    text.save();
    const textScale = TEXT.width / TEXT_BOX.w;
    text.translate(TEXT.left - TEXT_BOX.x * textScale, TEXT.baseline);
    text.scale(textScale, textScale);
    text.fillStyle = '#000';
    text.fill(textOutline, 'nonzero');
    text.restore();
    if (wiped < 1) { // soft-edged wipe, from the first letter
      const feather = 50;
      const edge = TEXT.left + (TEXT.width + feather) * easeWipe(wiped);
      const gradient = text.createLinearGradient(edge - feather, 0, edge, 0);
      gradient.addColorStop(0, '#000');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      text.globalCompositeOperation = 'destination-in';
      text.fillStyle = gradient;
      text.fillRect(0, 0, SIZE, SIZE);
    }
    screen.setTransform(1, 0, 0, 1, 0, 0);
    screen.drawImage(textLayer, 0, 0);
  };
}
