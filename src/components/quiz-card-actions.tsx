'use client';

import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Share2 } from 'lucide-react';

export function QuizCardActions({ quizId }: { quizId: string }) {
  const { toast } = useToast();

  const handleShare = () => {
    const url = `${window.location.origin}/quiz/${quizId}`;
    navigator.clipboard.writeText(url);
    toast({
      title: 'Link Copied!',
      description: 'The quiz link has been copied to your clipboard.',
    });
  };

  return (
    <Button variant="secondary" onClick={handleShare}>
      <Share2 className="mr-2 h-4 w-4" />
      Share
    </Button>
  );
}
