'use client';

import Link from 'next/link';
import { Moon, Sun, Volume1, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { AboutButton } from '@/components/layout/about-button';


const THEME_KEY = 'reviewFreeTheme';
const VOLUME_KEY = 'reviewFreeVolume';
const DEFAULT_VOLUME = 0.25;

// Storage can be unavailable (for example in some private windows), so never let it break the page.
function readSetting(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveSetting(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The setting just won't be remembered.
  }
}

export function AppHeader() {
  const [theme, setTheme] = useState('light');
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const volumeRef = useRef(DEFAULT_VOLUME);
  const volumeBeforeMuteRef = useRef(DEFAULT_VOLUME);
  const fadeRef = useRef<ReturnType<typeof setInterval>>(undefined);

  // Effect to initialize and clean up the audio element
  useEffect(() => {
    const savedTheme = readSetting(THEME_KEY) === 'dark' ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    setTheme(savedTheme);

    const savedValue = readSetting(VOLUME_KEY);
    const savedVolume = savedValue === null ? NaN : Number(savedValue);
    if (savedVolume >= 0 && savedVolume <= 1) {
      volumeRef.current = savedVolume;
      if (savedVolume > 0) volumeBeforeMuteRef.current = savedVolume;
      setVolume(savedVolume);
    }

    if (typeof window !== 'undefined' && !audioRef.current) {
      const audio = new Audio('/audio/background-music.mp3');
       audio.addEventListener('error', (e) => {
          console.error('Error loading audio file. Make sure the file exists at public/audio/background-music.mp3 and was pushed to your Git repository.', e);
      });
      audioRef.current = audio;
      audioRef.current.loop = true;
    }
    
    const audio = audioRef.current;
    if(!audio) return;

    const playAudioOnFirstInteraction = () => {
      if (audio.paused) {
        audio.volume = 0;
        audio.play().catch((error) => {
          console.error('Audio play on interaction failed:', error);
        });

        fadeRef.current = setInterval(() => {
          const target = volumeRef.current;
          if (audio.volume < target - 0.02) {
            audio.volume = parseFloat((audio.volume + 0.02).toFixed(2));
          } else {
            audio.volume = target;
            clearInterval(fadeRef.current);
          }
        }, 80);
      }
      window.removeEventListener('click', playAudioOnFirstInteraction);
      window.removeEventListener('keydown', playAudioOnFirstInteraction);
    };

    window.addEventListener('click', playAudioOnFirstInteraction);
    window.addEventListener('keydown', playAudioOnFirstInteraction);

    return () => {
      clearInterval(fadeRef.current);
      if(audio) audio.pause();
      window.removeEventListener('click', playAudioOnFirstInteraction);
      window.removeEventListener('keydown', playAudioOnFirstInteraction);
    };
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    setTheme(newTheme);
    saveSetting(THEME_KEY, newTheme);
  };

  const changeVolume = (newVolume: number) => {
    clearInterval(fadeRef.current); // The user's choice wins over the fade-in.
    volumeRef.current = newVolume;
    if (newVolume > 0) volumeBeforeMuteRef.current = newVolume;
    if (audioRef.current) audioRef.current.volume = newVolume;
    setVolume(newVolume);
    saveSetting(VOLUME_KEY, String(newVolume));
  };

  const handleVolumeChange = (value: number[]) => {
    changeVolume(value[0] / 100);
  };

  const toggleMute = () => {
    changeVolume(volume === 0 ? volumeBeforeMuteRef.current : 0);
  };

  const VolumeIcon = () => {
    if (volume === 0) return <VolumeX className="h-5 w-5" />;
    if (volume > 0 && volume <= 0.5) return <Volume1 className="h-5 w-5" />;
    return <Volume2 className="h-5 w-5" />;
  };

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-3 sm:px-4">
        <div className="flex items-center gap-3 sm:gap-8">
            <Link href="/" className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap font-bold text-base sm:text-lg">
              {/* The logo is black, and turned white in dark mode. A plain img is enough for this small file. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo/mark.png" alt="" width={36} height={36} className="h-8 w-8 sm:h-9 sm:w-9 dark:invert" />
              <span className="font-headline">Review Free</span>
            </Link>
            <nav>
                <Link href="/quizzes" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Quizzes
                </Link>
            </nav>
        </div>
        <div className="flex items-center sm:gap-2 [&>button]:h-9 [&>button]:w-9 sm:[&>button]:h-10 sm:[&>button]:w-10">
            <AboutButton />
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
            </Button>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <VolumeIcon />
                        <span className="sr-only">Adjust volume</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-48 p-2">
                    <Slider
                        value={[volume * 100]}
                        max={100}
                        step={1}
                        onValueChange={handleVolumeChange}
                     />
                    <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={toggleMute}>
                        {volume === 0 ? 'Unmute' : 'Mute'}
                    </Button>
                </PopoverContent>
            </Popover>
        </div>
      </div>
    </header>
  );
}
