'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/lib/hooks/use-toast';
import { Copy, Share2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';

/** Shows a QR code and link for taking a quiz. This is never the private edit link. */
export function ShareQuizButton({ quizId, quizTitle }: { quizId: string; quizTitle: string }) {
  const { toast } = useToast();
  const [url, setUrl] = useState('');

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: 'Link Copied!', description: 'The quiz link has been copied to your clipboard.' });
    } catch {
      toast({ variant: 'destructive', title: 'Could not copy', description: 'Select the link and copy it yourself.' });
    }
  };

  return (
    // The page address is only known in the browser, so the link is built when the dialog opens.
    <Dialog onOpenChange={open => open && setUrl(`${window.location.origin}/quiz/${quizId}`)}>
      <DialogTrigger asChild>
        <Button variant="secondary">
          <Share2 className="mr-2 h-4 w-4" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle className="break-words pr-6">Share &quot;{quizTitle}&quot;</DialogTitle>
          <DialogDescription>Scan the code or send the link to let others take this quiz.</DialogDescription>
        </DialogHeader>
        {url && (
          // Always black on white, so phone cameras can read it in dark mode too.
          <div className="mx-auto rounded-md bg-white p-3">
            <QRCodeSVG value={url} size={224} marginSize={2} title={`QR code for ${quizTitle}`} />
          </div>
        )}
        <div className="flex gap-2">
          <Input readOnly value={url} aria-label="Quiz link" onFocus={event => event.target.select()} />
          <Button onClick={copyLink}>
            <Copy className="mr-2 h-4 w-4" />
            Copy
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
