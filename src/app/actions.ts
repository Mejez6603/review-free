'use server';

import { generateQuizFromFile } from '@/ai/flows/quiz-generation-from-file';
import { addQuizEntry, saveQuiz, updateQuiz } from '@/lib/quiz-store';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';

export type FormState = {
  status: 'success' | 'error';
  message: string;
  quizId?: string;
};

// This action is designed to be called from a client-side handler.
// It takes FormData and returns a state object.
export async function createQuizAction(
  formData: FormData
): Promise<FormState> {
  const file = formData.get('file') as File;

  if (!file || file.size === 0) {
    return {
        status: 'error',
        message: 'No file uploaded.',
    };
  }
  
  // In a real app, you would use a library to parse the file content.
  // e.g., pdf-parse for PDFs, mammoth for DOCX.
  // For this demonstration, we'll use placeholder text.
  const documentText = `This is simulated text content from the file "${file.name}". AI will generate a quiz based on this. In a real application, this text would be extracted from the uploaded document. Key points: The sky is blue. Water is wet. Fire is hot.`;

  try {
    const quizData = await generateQuizFromFile({
      documentText,
      fileType: file.type,
    });
    
    const newQuiz = await saveQuiz({
      ...quizData,
      title: file.name,
    });

    revalidatePath('/quizzes');

    return {
        status: 'success',
        message: 'Quiz created successfully!',
        quizId: newQuiz.id,
    };

  } catch (error) {
    console.error('Error in createQuizAction:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while generating the quiz.';
    return {
        status: 'error',
        message: `Failed to create quiz. The AI model may be busy or an error occurred. (${errorMessage})`,
    };
  }
}


// Zod schemas for validation
const multipleChoiceQuestionSchema = z.object({
  question: z.string().min(1, 'Question is required.'),
  options: z.array(z.string().min(1, 'Option cannot be empty.')).min(2, 'At least two options are required.'),
  correctAnswerIndex: z.coerce.number().int(),
});

const trueFalseQuestionSchema = z.object({
  question: z.string().min(1, 'Question is required.'),
  correctAnswer: z.boolean(),
});

const manualQuizSchema = z.object({
  title: z.string().min(1, 'Quiz title is required.'),
  multipleChoiceQuestions: z.array(multipleChoiceQuestionSchema),
  trueFalseQuestions: z.array(trueFalseQuestionSchema),
});


export async function createManualQuizAction(
  data: z.infer<typeof manualQuizSchema>
): Promise<FormState> {
    try {
        const validatedData = manualQuizSchema.parse(data);
        if (validatedData.multipleChoiceQuestions.length === 0 && validatedData.trueFalseQuestions.length === 0) {
            return {
                status: 'error',
                message: 'A quiz must have at least one question.',
            };
        }
        const newQuiz = await saveQuiz({
            title: validatedData.title,
            multipleChoiceQuestions: validatedData.multipleChoiceQuestions,
            trueFalseQuestions: validatedData.trueFalseQuestions,
        });

        revalidatePath('/quizzes');

        return {
            status: 'success',
            message: 'Quiz created successfully!',
            quizId: newQuiz.id,
        };

    } catch (error) {
        console.error('Error in createManualQuizAction:', error);
        if (error instanceof z.ZodError) {
            return {
                status: 'error',
                message: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
            };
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
  data: z.infer<typeof manualQuizSchema>
): Promise<FormState> {
    try {
        const validatedData = manualQuizSchema.parse(data);
         if (validatedData.multipleChoiceQuestions.length === 0 && validatedData.trueFalseQuestions.length === 0) {
            return {
                status: 'error',
                message: 'A quiz must have at least one question.',
            };
        }
        const updatedQuiz = await updateQuiz(quizId, {
            title: validatedData.title,
            multipleChoiceQuestions: validatedData.multipleChoiceQuestions,
            trueFalseQuestions: validatedData.trueFalseQuestions,
        });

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
        if (error instanceof z.ZodError) {
            return {
                status: 'error',
                message: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
            };
        }
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while updating the quiz.';
        return {
            status: 'error',
            message: errorMessage,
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
