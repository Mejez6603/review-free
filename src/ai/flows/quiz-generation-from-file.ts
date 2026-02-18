'use server';
/**
 * @fileOverview A Genkit flow for generating multiple-choice and true/false quiz questions from an uploaded document's text content.
 *
 * - generateQuizFromFile - A function that handles the quiz generation process.
 * - GenerateQuizFromFileInput - The input type for the generateQuizFromFile function.
 * - GenerateQuizFromFileOutput - The return type for the generateQuizFromFile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuizFromFileInputSchema = z.object({
  documentText: z.string().describe('The extracted text content from the uploaded study document.'),
  fileType: z.string().describe('The MIME type of the original uploaded document (e.g., "application/pdf").'),
});
export type GenerateQuizFromFileInput = z.infer<typeof GenerateQuizFromFileInputSchema>;

const MultipleChoiceQuestionSchema = z.object({
  question: z.string().describe('The multiple-choice question text.'),
  options: z.array(z.string()).min(2).describe('An array of possible answers for the multiple-choice question.'),
  correctAnswerIndex: z.number().int().describe('The zero-based index of the correct answer in the options array.'),
});

const TrueFalseQuestionSchema = z.object({
  question: z.string().describe('The true/false question text.'),
  correctAnswer: z.boolean().describe('The correct answer for the true/false question (true or false).'),
});

const GenerateQuizFromFileOutputSchema = z.object({
  multipleChoiceQuestions: z.array(MultipleChoiceQuestionSchema).describe('An array of generated multiple-choice questions.'),
  trueFalseQuestions: z.array(TrueFalseQuestionSchema).describe('An array of generated true/false questions.'),
});
export type GenerateQuizFromFileOutput = z.infer<typeof GenerateQuizFromFileOutputSchema>;

export async function generateQuizFromFile(input: GenerateQuizFromFileInput): Promise<GenerateQuizFromFileOutput> {
  return generateQuizFromFileFlow(input);
}

const quizGenerationPrompt = ai.definePrompt({
  name: 'quizGenerationPrompt',
  input: {schema: GenerateQuizFromFileInputSchema},
  output: {schema: GenerateQuizFromFileOutputSchema},
  prompt: `You are an expert quiz generator. Your task is to create a quiz with multiple-choice and true/false questions based on the provided document text.\n\nThe document content is from a file of type: {{{fileType}}}\n\nDocument Content:\n{{{documentText}}}\n\nInstructions for Quiz Generation:\n1.  Generate at least 5 multiple-choice questions. Each multiple-choice question should have exactly 4 options, and one correct answer.\n2.  Generate at least 5 true/false questions.\n3.  Ensure questions are directly answerable from the provided document content.\n4.  Avoid ambiguous questions or options.\n5.  Format the output strictly as a JSON object matching the provided schema.`,
});

const generateQuizFromFileFlow = ai.defineFlow(
  {
    name: 'generateQuizFromFileFlow',
    inputSchema: GenerateQuizFromFileInputSchema,
    outputSchema: GenerateQuizFromFileOutputSchema,
  },
  async input => {
    const {output} = await quizGenerationPrompt(input);
    if (!output) {
      throw new Error('Failed to generate quiz from document text.');
    }
    return output;
  }
);
