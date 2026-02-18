'use server';

import { generateQuizFromFile } from '@/ai/flows/quiz-generation-from-file';
import { saveQuiz } from '@/lib/quiz-store';
import { redirect } from 'next/navigation';

// This action now redirects on success or throws an error.
// This is a more standard and robust pattern for form actions.
export async function createQuizAction(formData: FormData) {
  const file = formData.get('file') as File;

  if (!file || file.size === 0) {
    throw new Error('No file uploaded.');
  }
  
  // In a real app, you would use a library to parse the file content.
  // e.g., pdf-parse for PDFs, mammoth for DOCX.
  // For this demonstration, we'll use placeholder text.
  const documentText = `This is simulated text content from the file "${file.name}". AI will generate a quiz based on this. In a real application, this text would be extracted from the uploaded document. Key points: The sky is blue. Water is wet. Fire is hot.`;

  let quizId: string;
  try {
    const quizData = await generateQuizFromFile({
      documentText,
      fileType: file.type,
    });
    
    const newQuiz = await saveQuiz({
      ...quizData,
      title: file.name,
    });

    quizId = newQuiz.id;

  } catch (error) {
    console.error('Error in createQuizAction:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while generating the quiz.';
    // Throwing an error will be caught by the nearest error.js boundary
    throw new Error(`Failed to create quiz. The AI model may be busy or an error occurred. (${errorMessage})`);
  }
  
  // Redirect to the new quiz page upon successful creation.
  redirect(`/quiz/${quizId}`);
}
