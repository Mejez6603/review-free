'use client';

import { createQuizAction, type CreateQuizActionState } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Upload } from 'lucide-react';
import { useEffect, useRef, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? (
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
    const [state, formAction] = useActionState(createQuizAction, initialState);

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

    return (
        <Card className="w-full max-w-lg mx-auto">
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Create a New Quiz</CardTitle>
                <CardDescription>Upload a document and we'll generate a quiz for you.</CardDescription>
            </CardHeader>
            <CardContent>
                <form action={formAction} ref={formRef} className="space-y-4">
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
                    <SubmitButton />
                </form>
            </CardContent>
        </Card>
    );
}
