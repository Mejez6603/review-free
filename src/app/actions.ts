'use server';

import { generateQuizFromFile } from '@/ai/flows/quiz-generation-from-file';
import { saveQuiz } from '@/lib/quiz-store';

export type CreateQuizActionState = {
  status: 'idle' | 'error' | 'success';
  message: string;
  quizId?: string;
}

// The action now takes a previous state and the form data.
export async function createQuizAction(prevState: CreateQuizActionState, formData: FormData): Promise<CreateQuizActionState> {
  const file = formData.get('file') as File;

  if (!file || file.size === 0) {
    return { status: 'error', message: 'No file uploaded.' };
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
    
    // On success, we don't redirect here anymore.
    // We return a success state with the new quiz ID.
    return { status: 'success', message: 'Quiz created!', quizId: newQuiz.id };

  } catch (error) {
    console.error('Error in createQuizAction:', error);
    // On failure, we return an error state.
    return { status: 'error', message: 'Failed to create quiz. The AI model may be busy. Please try again.' };
  }
}
