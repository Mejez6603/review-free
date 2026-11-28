'use client';

import { deleteQuizAction } from '@/app/actions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/lib/hooks/use-toast';
import { editLink, getEditKey, removeEditKey } from '@/lib/quiz/edit-keys';
import { Link2, Loader2, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

/** Edit, link and delete buttons. Shown only when this browser holds the quiz's edit key. */
export function QuizOwnerActions({ quizId, quizTitle }: { quizId: string; quizTitle: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editKey, setEditKey] = useState<string>();
  const [isDeleting, setIsDeleting] = useState(false);

  // Browser storage only exists after the page has loaded.
  useEffect(() => {
    setEditKey(getEditKey(quizId));
  }, [quizId]);

  if (!editKey) return null;

  const handleCopyLink = async () => {
    const url = editLink(window.location.origin, quizId, editKey);
    try {
      await navigator.clipboard.writeText(url);
      toast({
        title: 'Private Edit Link Copied!',
        description: 'Keep it somewhere safe. Anyone with this link can edit or delete the quiz.',
      });
    } catch {
      window.prompt('Copy your private edit link. Anyone with it can edit or delete the quiz.', url);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await deleteQuizAction(quizId, editKey);
      if (result.status === 'success') {
        removeEditKey(quizId);
        toast({ title: result.message });
        router.refresh();
      } else {
        toast({ variant: 'destructive', title: 'Delete Failed', description: result.message });
      }
    } catch {
      toast({ variant: 'destructive', title: 'Delete Failed', description: 'Please try again later.' });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Button asChild variant="outline">
        <Link href={`/quiz/${quizId}/edit`}>
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </Link>
      </Button>
      <Button variant="outline" onClick={handleCopyLink}>
        <Link2 className="mr-2 h-4 w-4" />
        Copy Edit Link
      </Button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" className="min-[360px]:col-span-2" disabled={isDeleting}>
            {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
            Delete Quiz
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &quot;{quizTitle}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the quiz and all of its leaderboard entries. It cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
