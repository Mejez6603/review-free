'use client';

import Link from 'next/link';
import { BookOpenText, Moon, Sun, Volume1, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { AboutButton } from './about-button';


export function AppHeader({ readmeContent }: { readmeContent: string }) {
  const [theme, setTheme] = useState('light');
  const [volume, setVolume] = useState(0.25);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Effect to initialize and clean up the audio element
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    setTheme('light');

    if (typeof window !== 'undefined' && !audioRef.current) {
      const audio = new Audio('/music/000001.mp3');
       audio.addEventListener('error', (e) => {
          console.error('Error loading audio file. Make sure the file exists at public/music/000001.mp3 and was pushed to your Git repository.', e);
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

        const initialTargetVolume = 0.25; 
        const fadeAudioIn = setInterval(() => {
          if (audio.volume < initialTargetVolume - 0.02) {
            audio.volume = parseFloat((audio.volume + 0.02).toFixed(2));
          } else {
            audio.volume = initialTargetVolume;
            setVolume(initialTargetVolume); // Sync state with initial play volume
            clearInterval(fadeAudioIn);
          }
        }, 80);
      }
      window.removeEventListener('click', playAudioOnFirstInteraction);
      window.removeEventListener('keydown', playAudioOnFirstInteraction);
    };

    window.addEventListener('click', playAudioOnFirstInteraction);
    window.addEventListener('keydown', playAudioOnFirstInteraction);

    return () => {
      if(audio) audio.pause();
      window.removeEventListener('click', playAudioOnFirstInteraction);
      window.removeEventListener('keydown', playAudioOnFirstInteraction);
    };
  }, []);

  // Separate effect to sync React state with audio element volume
  useEffect(() => {
    if(audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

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

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0] / 100);
  };

  const VolumeIcon = () => {
    if (volume === 0) return <VolumeX className="h-5 w-5" />;
    if (volume > 0 && volume <= 0.5) return <Volume1 className="h-5 w-5" />;
    return <Volume2 className="h-5 w-5" />;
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
            <AboutButton readmeContent={readmeContent} />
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
                </PopoverContent>
            </Popover>
        </div>
      </div>
    </header>
  );
}
