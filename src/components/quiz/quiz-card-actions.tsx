'use client';

import { duplicateQuizAction } from '@/app/actions';
import { ShareQuizButton } from '@/components/quiz/share-quiz-button';
import { Button } from '@/components/ui/button';
import { useToast } from '@/lib/hooks/use-toast';
import { saveEditKey } from '@/lib/quiz/edit-keys';
import { CopyPlus, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** The card buttons available to everyone: share and duplicate. */
export function QuizCardActions({ quizId, quizTitle }: { quizId: string; quizTitle: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isDuplicating, setIsDuplicating] = useState(false);

  const handleDuplicate = async () => {
    setIsDuplicating(true);
    try {
      const result = await duplicateQuizAction(quizId);
      if (result.status === 'success' && result.quizId && result.editKey) {
        const saved = saveEditKey(result.quizId, result.editKey);
        toast({
          title: result.message,
          description: saved
            ? 'The copy is yours to edit.'
            : 'This browser could not save the edit key, so you will not be able to edit the copy.',
        });
        // Clear any search, so the new copy is visible at the top.
        router.push('/quizzes');
        router.refresh();
      } else {
        toast({ variant: 'destructive', title: 'Duplicate Failed', description: result.message });
      }
    } catch {
      toast({ variant: 'destructive', title: 'Duplicate Failed', description: 'Please try again later.' });
    } finally {
      setIsDuplicating(false);
    }
  };

  return (
    <>
      <ShareQuizButton quizId={quizId} quizTitle={quizTitle} />
      <Button variant="secondary" onClick={handleDuplicate} disabled={isDuplicating}>
        {isDuplicating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CopyPlus className="mr-2 h-4 w-4" />}
        Duplicate
      </Button>
    </>
  );
}
