'use client';

import { createQuizAction, type CreateQuizActionState } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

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

const initialState: CreateQuizActionState = {
    status: 'idle',
    message: '',
};

export function FileUploadForm() {
    const formRef = useRef<HTMLFormElement>(null);
    const router = useRouter();
    const { toast } = useToast();
    const [state, setState] = useState<CreateQuizActionState>(initialState);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        if (state.status === 'success' && state.quizId) {
            router.push(`/quiz/${state.quizId}`);
        } else if (state.status === 'error') {
            toast({
                variant: 'destructive',
                title: 'Quiz Creation Failed',
                description: state.message,
            });
        }
    }, [state, router, toast]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(async () => {
            const result = await createQuizAction(state, formData);
            setState(result);
            if (result.status === 'success' && result.quizId) {
                formRef.current?.reset();
            }
        });
    };

    return (
        <Card className="w-full max-w-lg mx-auto">
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Create a New Quiz</CardTitle>
                <CardDescription>Upload a document and we'll generate a quiz for you.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} ref={formRef} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="file-upload">Study Document</Label>
                        <Input 
                            id="file-upload" 
                            name="file" 
                            type="file"
                            required
                            accept=".pptx,.docx,.xlsx,.pdf"
                            className="file:text-primary file:font-semibold"
                        />
                        <p className="text-sm text-muted-foreground">Supported formats: .pptx, .docx, .xlsx, .pdf</p>
                    </div>
                    <SubmitButton isPending={isPending} />
                </form>
            </CardContent>
        </Card>
    );
}
