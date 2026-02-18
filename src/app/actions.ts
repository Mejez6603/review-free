'use server';

import { generateQuizFromFile } from '@/ai/flows/quiz-generation-from-file';
import { saveQuiz } from '@/lib/quiz-store';
import { redirect } from 'next/navigation';

export async function createQuizAction(formData: FormData) {
  const file = formData.get('file') as File;

  if (!file || file.size === 0) {
    throw new Error('No file uploaded.');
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

    redirect(`/quiz/${newQuiz.id}`);
  } catch (error) {
    console.error('Error generating quiz:', error);
    // In a production app, you might redirect to an error page or return a message to the client.
    // For this demo, re-throwing the error will be caught by Next.js's error boundary.
    throw new Error('Failed to create the quiz. The AI model might be unavailable or returned an invalid response.');
  }
}
