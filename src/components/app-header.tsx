'use client';

import Link from 'next/link';
import { BookOpenText, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState } from 'react';

export function AppHeader() {
  const [theme, setTheme] = useState('light');
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Set initial theme to light
    document.documentElement.classList.remove('dark');
    setTheme('light');

    // Initialize audio but don't play it yet
    if (typeof window !== 'undefined' && !audioRef.current) {
      audioRef.current = new Audio('/music/000001.mp3');
      audioRef.current.loop = true;
    }

    const playAudioOnFirstInteraction = () => {
      if (audioRef.current && audioRef.current.paused) {
        audioRef.current.play().catch((error) => {
          console.error('Audio play on interaction failed:', error);
        });
      }
      // Remove the listener so it only runs once
      window.removeEventListener('click', playAudioOnFirstInteraction);
      window.removeEventListener('keydown', playAudioOnFirstInteraction);
    };

    // Add listeners for the first user interaction
    window.addEventListener('click', playAudioOnFirstInteraction);
    window.addEventListener('keydown', playAudioOnFirstInteraction);

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      window.removeEventListener('click', playAudioOnFirstInteraction);
      window.removeEventListener('keydown', playAudioOnFirstInteraction);
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prevTheme) => {
      const newTheme = prevTheme === 'light' ? 'dark' : 'light';
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return newTheme;
    });
  };

  const toggleMute = () => {
    if (audioRef.current) {
      const newMutedState = !audioRef.current.muted;
      audioRef.current.muted = newMutedState;
      setIsMuted(newMutedState);

      if (!newMutedState && audioRef.current.paused) {
        audioRef.current.play().catch((error) => {
          console.error('Failed to play audio on unmute:', error);
        });
      }
    }
  };

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg">
              <BookOpenText className="h-6 w-6 text-primary" />
              <span className="font-headline">Review Free</span>
            </Link>
            <nav>
                <Link href="/quizzes" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Quizzes
                </Link>
            </nav>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleMute}>
                {isMuted ? (
                    <VolumeX className="h-5 w-5" />
                ) : (
                    <Volume2 className="h-5 w-5" />
                )}
                <span className="sr-only">Toggle music</span>
            </Button>
        </div>
      </div>
    </header>
  );
}
