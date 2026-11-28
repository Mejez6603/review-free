'use client';

import { verifyEditKeyAction } from '@/app/actions';
import { QuizEditorForm } from '@/components/quiz-editor/quiz-editor-form';
import { Button } from '@/components/ui/button';
import { editKeyFromHash, getEditKey, saveEditKey } from '@/lib/quiz/edit-keys';
import type { Quiz } from '@/lib/quiz/types';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type Access = { status: 'checking' } | { status: 'denied'; message: string } | { status: 'allowed'; editKey: string };

const NOT_CREATOR = 'Only the creator can edit this quiz. Open it in the browser that created it, or use the private edit link.';

/** Shows the edit form only to someone holding the quiz's edit key. */
export function EditQuizGate({ quiz }: { quiz: Quiz }) {
  const [access, setAccess] = useState<Access>({ status: 'checking' });

  useEffect(() => {
    let cancelled = false;
    const allow = (editKey: string) => !cancelled && setAccess({ status: 'allowed', editKey });
    const deny = (message: string) => !cancelled && setAccess({ status: 'denied', message });

    const storedKey = getEditKey(quiz.id);
    const linkKey = editKeyFromHash(window.location.hash);

    if (!linkKey || linkKey === storedKey) {
      if (storedKey) allow(storedKey);
      else deny(NOT_CREATOR);
    } else {
      // Check a key from a link before saving it, so a bad link cannot replace a good key.
      verifyEditKeyAction(quiz.id, linkKey)
        .then(valid => {
          if (valid) {
            saveEditKey(quiz.id, linkKey);
            // Remove the secret from the address bar.
            window.history.replaceState(window.history.state, '', window.location.pathname);
            allow(linkKey);
          } else if (storedKey) {
            allow(storedKey);
          } else {
            deny('This edit link is not valid.');
          }
        })
        .catch(() => deny('The edit link could not be checked. Please reload to try again.'));
    }

    return () => {
      cancelled = true;
    };
  }, [quiz.id]);

  if (access.status === 'checking') {
    return <Loader2 className="h-8 w-8 animate-spin" />;
  }

  if (access.status === 'denied') {
    return (
      <div className="flex flex-col items-center gap-4 text-center max-w-md">
        <p className="text-muted-foreground">{access.message}</p>
        <Button asChild>
          <Link href="/quizzes">Back to Quizzes</Link>
        </Button>
      </div>
    );
  }

  return <QuizEditorForm initialData={quiz} editKey={access.editKey} />;
}
