'use client';

import { useEffect, useRef, useState } from 'react';
import { ANIMATION_SECONDS, createSignatureRenderer, SIGNATURE_IMAGE } from '@/lib/splash/signature-animation';
import { SPLASH_SEEN_CLASS, SPLASH_SEEN_KEY } from '@/lib/splash/start-script';
import { cn } from '@/lib/utils';

const HOLD_MS = 400; // the finished logo stays this long
const STILL_MS = 900; // for people who turn animations off
const FADE_MS = 300;
const LOAD_LIMIT_MS = 3000; // never keep a slow connection waiting for the logo

/** The studio logo, shown once when the website is first opened. A tap, click or key skips it. */
export function SplashScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'showing' | 'leaving' | 'gone'>('showing');

  useEffect(() => {
    if (document.documentElement.classList.contains(SPLASH_SEEN_CLASS)) {
      setPhase('gone');
      return;
    }

    let frame = 0;
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    const leave = () => {
      cancelAnimationFrame(frame);
      try {
        sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
      } catch {
        // Storage is blocked, so the splash will show again after a reload.
      }
      setPhase(current => (current === 'showing' ? 'leaving' : current));
    };
    const loadTimer = setTimeout(leave, LOAD_LIMIT_MS);

    const image = new Image();
    image.onerror = leave;
    image.onload = () => {
      clearTimeout(loadTimer);
      const canvas = canvasRef.current;
      const render = canvas && createSignatureRenderer(canvas, image);
      if (!render) return leave();

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        render(ANIMATION_SECONDS);
        holdTimer = setTimeout(leave, STILL_MS);
        return;
      }

      let start: number | undefined;
      const step = (now: number) => {
        start ??= now;
        const time = (now - start) / 1000;
        render(time);
        if (time < ANIMATION_SECONDS) frame = requestAnimationFrame(step);
        else holdTimer = setTimeout(leave, HOLD_MS);
      };
      frame = requestAnimationFrame(step);
    };
    image.src = SIGNATURE_IMAGE;

    window.addEventListener('keydown', leave);
    window.addEventListener('splash-skip', leave);

    return () => {
      image.onload = image.onerror = null;
      cancelAnimationFrame(frame);
      clearTimeout(loadTimer);
      clearTimeout(holdTimer);
      window.removeEventListener('keydown', leave);
      window.removeEventListener('splash-skip', leave);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const timer = setTimeout(() => {
      // Keeps it hidden if the layout is created again.
      document.documentElement.classList.add(SPLASH_SEEN_CLASS);
      setPhase('gone');
    }, FADE_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  if (phase === 'gone') return null;

  return (
    <div
      aria-hidden="true"
      data-testid="splash-screen"
      onClick={() => window.dispatchEvent(new Event('splash-skip'))}
      // pointer-events-auto: an open window (such as the name prompt) turns clicks off elsewhere.
      className={cn(
        'splash-screen pointer-events-auto fixed inset-0 z-[200] flex cursor-pointer items-center justify-center bg-background transition-opacity',
        phase === 'leaving' && 'opacity-0',
      )}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      {/* The logo is drawn in black, and turned white in dark mode. */}
      <canvas ref={canvasRef} className="h-[min(85vmin,440px)] w-[min(85vmin,440px)] dark:invert" />
    </div>
  );
}
