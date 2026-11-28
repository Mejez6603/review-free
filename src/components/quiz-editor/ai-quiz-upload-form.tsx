'use client';

import { createQuizAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/lib/hooks/use-toast';
import { saveEditKey } from '@/lib/quiz/edit-keys';
import { MAX_FILE_BYTES, MAX_FILE_LABEL, SUPPORTED_EXTENSIONS } from '@/lib/documents/upload-limits';

function SubmitButton({ isPending }: { isPending: boolean }) {
    return (
        <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Quiz...
                </>
            ) : (
                <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload & Generate
                </>
            )}
        </Button>
    );
}

export function AiQuizUploadForm() {
    const router = useRouter();
    const { toast } = useToast();
    const [isPending, setIsPending] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        // Check here too: an oversized upload is rejected before the server action can explain why.
        const file = formData.get('file') as File;
        if (file.size > MAX_FILE_BYTES) {
            toast({
                variant: 'destructive',
                title: 'File Too Large',
                description: `Please choose a file no larger than ${MAX_FILE_LABEL}.`,
            });
            return;
        }

        setIsPending(true);

        try {
            const result = await createQuizAction(formData);

            if (result.status === 'success' && result.quizId) {
                if (result.editKey) saveEditKey(result.quizId, result.editKey);
                router.push('/quizzes');
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Quiz Creation Failed',
                    description: result.message,
                });
            }
        } catch (error) {
             toast({
                variant: 'destructive',
                title: 'Quiz Creation Failed',
                description: 'An unexpected error occurred. Please try again.',
            });
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Card className="w-full max-w-lg mx-auto">
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Generate Quiz with AI</CardTitle>
                <CardDescription>Upload a document and we'll generate a quiz for you.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="file-upload">Study Document</Label>
                        <Input 
                            id="file-upload" 
                            name="file" 
                            type="file"
                            required
                            accept={SUPPORTED_EXTENSIONS.join(',')}
                            className="file:text-primary file:font-semibold"
                        />
                        <p className="text-sm text-muted-foreground">Supported formats: {SUPPORTED_EXTENSIONS.join(', ')} (up to {MAX_FILE_LABEL})</p>
                    </div>
                    <SubmitButton isPending={isPending} />
                </form>
            </CardContent>
        </Card>
    );
}
