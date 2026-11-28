'use server';

import { generateQuizFromFile } from '@/ai/flows/quiz-generation-from-file';
import { addQuizEntry, deleteQuiz, isPermissionDenied, saveQuiz, updateQuiz, verifyEditKey, getQuiz } from '@/lib/database/quiz-repository';
import { DocumentError, extractDocument } from '@/lib/documents/document-extractor';
import { MAX_FILE_BYTES, MAX_FILE_LABEL } from '@/lib/documents/upload-limits';
import { AI_GENERATION_ENABLED } from '@/lib/config/feature-flags';
import { z } from 'zod';
import { quizDataSchema, type QuizData } from '@/lib/quiz/schema';
import { revalidatePath } from 'next/cache';

export type FormState = {
  status: 'success' | 'error';
  message: string;
  quizId?: string;
  /** Sent only to the person who just created the quiz. */
  editKey?: string;
};

const quizIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/);
const editKeySchema = z.string().regex(/^[0-9a-f]{64}$/);

const NOT_OWNER_MESSAGE = "The database refused this change. Make sure you are using the creator's browser or private edit link.";

// This action is designed to be called from a client-side handler.
// It takes FormData and returns a state object.
export async function createQuizAction(
  formData: FormData
): Promise<FormState> {
  // Checked here as well, because a server action can be called without visiting the page.
  if (!AI_GENERATION_ENABLED) {
    return {
        status: 'error',
        message: 'AI quiz generation is temporarily unavailable.',
    };
  }

  const file = formData.get('file') as File;

  if (!file || file.size === 0) {
    return {
        status: 'error',
        message: 'No file uploaded.',
    };
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
        status: 'error',
        message: `The file is too large. The limit is ${MAX_FILE_LABEL}.`,
    };
  }

  try {
    const studyDocument = await extractDocument(file.name, new Uint8Array(await file.arrayBuffer()));

    const quizData = await generateQuizFromFile({
      ...(studyDocument.kind === 'pdf'
        ? { documentDataUri: studyDocument.dataUri }
        : { documentText: studyDocument.text }),
      fileType: file.name.split('.').pop()?.toLowerCase() ?? '',
    });

    const { quiz: newQuiz, editKey } = await saveQuiz({
      ...quizData,
      title: file.name.replace(/\.[^.]+$/, '') || file.name,
    });

    revalidatePath('/quizzes');

    return {
        status: 'success',
        message: 'Quiz created successfully!',
        quizId: newQuiz.id,
        editKey,
    };

  } catch (error) {
    console.error('Error in createQuizAction:', error);
    if (error instanceof DocumentError) {
        return { status: 'error', message: error.message };
    }
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while generating the quiz.';
    return {
        status: 'error',
        message: `Failed to create quiz. The AI model may be busy or an error occurred. (${errorMessage})`,
    };
  }
}


function validationMessage(error: z.ZodError): string {
    return error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
}

function hasQuestions(quiz: z.output<typeof quizDataSchema>): boolean {
    return quiz.multipleChoiceQuestions.length + quiz.trueFalseQuestions.length + quiz.identificationQuestions.length > 0;
}

export async function createManualQuizAction(
  data: QuizData
): Promise<FormState> {
    try {
        const validatedData = quizDataSchema.parse(data);
        if (!hasQuestions(validatedData)) {
            return {
                status: 'error',
                message: 'A quiz must have at least one question.',
            };
        }
        const { quiz: newQuiz, editKey } = await saveQuiz(validatedData);

        revalidatePath('/quizzes');

        return {
            status: 'success',
            message: 'Quiz created successfully!',
            quizId: newQuiz.id,
            editKey,
        };

    } catch (error) {
        console.error('Error in createManualQuizAction:', error);
        if (error instanceof z.ZodError) {
            return { status: 'error', message: validationMessage(error) };
        }
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while creating the quiz.';
        return {
            status: 'error',
            message: errorMessage,
        };
    }
}

export async function updateManualQuizAction(
  quizId: string,
  data: QuizData,
  editKey: string
): Promise<FormState> {
    if (!quizIdSchema.safeParse(quizId).success || !editKeySchema.safeParse(editKey).success) {
        return { status: 'error', message: NOT_OWNER_MESSAGE };
    }
    try {
        const validatedData = quizDataSchema.parse(data);
        if (!hasQuestions(validatedData)) {
            return {
                status: 'error',
                message: 'A quiz must have at least one question.',
            };
        }
        const updatedQuiz = await updateQuiz(quizId, validatedData, editKey);

        if (!updatedQuiz) {
            return { status: 'error', message: 'Quiz not found.' };
        }

        revalidatePath('/quizzes');

        return {
            status: 'success',
            message: 'Quiz updated successfully!',
            quizId: updatedQuiz.id,
        };

    } catch (error) {
        console.error('Error in updateManualQuizAction:', error);
        if (isPermissionDenied(error)) {
            return { status: 'error', message: NOT_OWNER_MESSAGE };
        }
        if (error instanceof z.ZodError) {
            return { status: 'error', message: validationMessage(error) };
        }
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while updating the quiz.';
        return {
            status: 'error',
            message: errorMessage,
        };
    }
}

/** Anyone may copy a quiz. The copy gets its own edit key, which only the person copying receives. */
export async function duplicateQuizAction(quizId: string): Promise<FormState> {
    if (!quizIdSchema.safeParse(quizId).success) {
        return { status: 'error', message: 'Quiz not found.' };
    }
    try {
        const original = await getQuiz(quizId);
        if (!original) {
            return { status: 'error', message: 'Quiz not found.' };
        }
        // Copy the content only: no results, dates or IDs.
        const { quiz: copy, editKey } = await saveQuiz({
            title: `Copy of ${original.title}`,
            subject: original.subject,
            tags: original.tags,
            multipleChoiceQuestions: original.multipleChoiceQuestions,
            trueFalseQuestions: original.trueFalseQuestions,
            identificationQuestions: original.identificationQuestions,
        });
        revalidatePath('/quizzes');
        return { status: 'success', message: 'Quiz duplicated.', quizId: copy.id, editKey };
    } catch (error) {
        console.error('Error in duplicateQuizAction:', error);
        return { status: 'error', message: 'The quiz could not be duplicated. Please try again.' };
    }
}

/** Confirms a key taken from a private edit link before the browser remembers it. */
export async function verifyEditKeyAction(quizId: string, editKey: string): Promise<boolean> {
    if (!quizIdSchema.safeParse(quizId).success || !editKeySchema.safeParse(editKey).success) {
        return false;
    }
    return verifyEditKey(quizId, editKey);
}

export async function deleteQuizAction(quizId: string, editKey: string): Promise<FormState> {
    if (!quizIdSchema.safeParse(quizId).success || !editKeySchema.safeParse(editKey).success) {
        return { status: 'error', message: NOT_OWNER_MESSAGE };
    }
    try {
        await deleteQuiz(quizId, editKey);
        revalidatePath('/quizzes');
        return { status: 'success', message: 'Quiz deleted.' };
    } catch (error) {
        console.error('Error in deleteQuizAction:', error);
        return {
            status: 'error',
            message: isPermissionDenied(error) ? NOT_OWNER_MESSAGE : 'The quiz could not be deleted. Please try again.',
        };
    }
}

const quizEntrySchema = z.object({
    quizId: z.string(),
    username: z.string().min(1, 'Username is required.'),
    score: z.number().int(),
    totalQuestions: z.number().int(),
    timeTakenMs: z.number().int(),
});

export async function saveQuizEntryAction(
    data: z.infer<typeof quizEntrySchema>
) {
    try {
        const validatedData = quizEntrySchema.parse(data);
        await addQuizEntry(validatedData.quizId, {
            username: validatedData.username,
            score: validatedData.score,
            totalQuestions: validatedData.totalQuestions,
            timeTakenMs: validatedData.timeTakenMs,
        });
        revalidatePath(`/quiz/${validatedData.quizId}/leaderboard`);
    } catch (error) {
        console.error('Error saving quiz entry:', error);
        // This is a fire-and-forget action, so we don't need to return an error to the client.
    }
}
