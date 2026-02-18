'use server';

import { generateQuizFromFile } from '@/ai/flows/quiz-generation-from-file';
import { saveQuiz } from '@/lib/quiz-store';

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
