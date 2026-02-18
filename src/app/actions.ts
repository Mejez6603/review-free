'use server';

import { generateQuizFromFile } from '@/ai/flows/quiz-generation-from-file';
import { saveQuiz } from '@/lib/quiz-store';
import { redirect } from 'next/navigation';

// This action will run on the server and handle the entire quiz creation process.
// On success, it redirects the user to the new quiz page.
// On failure, it throws an error that the client component can catch.
export async function createQuizAction(formData: FormData) {
  const file = formData.get('file') as File;

  if (!file || file.size === 0) {
    // For actions, throwing an error is a standard way to signal failure.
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
    // This error will be caught by the client component's try/catch block.
    throw new Error('Failed to create quiz. The AI model may be busy. Please try again.');
  }
  
  // This function from `next/navigation` will trigger a server-side redirect.
  // The client will automatically follow it.
  redirect(`/quiz/${quizId}`);
}
