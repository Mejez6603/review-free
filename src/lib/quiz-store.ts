import type { Quiz, QuizEntry } from './types';

// Simple in-memory store. In a real app, use a database (e.g., Firestore, Redis).
// In development, we use a global variable to persist the store across hot reloads.
declare global {
  var quizStore: Map<string, Quiz> | undefined;
}

const quizStore = global.quizStore || (global.quizStore = new Map<string, Quiz>());

// This is a server-only module.
export async function getQuiz(id: string): Promise<Quiz | undefined> {
    return quizStore.get(id);
}

export async function getAllQuizzes(): Promise<Quiz[]> {
    // Return quizzes sorted by most recently created
    return Array.from(quizStore.values()).sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveQuiz(quizData: Omit<Quiz, 'id' | 'createdAt' | 'entries'>): Promise<Quiz> {
    const id = crypto.randomUUID();
    const quiz: Quiz = {
        ...quizData,
        id,
        createdAt: Date.now(),
        entries: [],
    };
    quizStore.set(id, quiz);

    // In a real app with a DB that has TTL, you'd set the expiry here.
    // For this demo, we'll just let it live in memory until the server restarts.
    return quiz;
}

export async function updateQuiz(id: string, quizData: Omit<Quiz, 'id' | 'createdAt' | 'entries'>): Promise<Quiz | undefined> {
    const existingQuiz = await getQuiz(id);
    if (!existingQuiz) {
        return undefined;
    }
    const updatedQuiz: Quiz = {
        ...existingQuiz,
        ...quizData,
        id: existingQuiz.id,
        createdAt: existingQuiz.createdAt,
    };
    quizStore.set(id, updatedQuiz);
    return updatedQuiz;
}


export async function addQuizEntry(quizId: string, entryData: Omit<QuizEntry, 'id' | 'completedAt'>): Promise<Quiz | undefined> {
    const quiz = await getQuiz(quizId);
    if (!quiz) {
        return undefined;
    }
    const newEntry: QuizEntry = {
        ...entryData,
        id: crypto.randomUUID(),
        completedAt: Date.now(),
    };
    quiz.entries.push(newEntry);
    quizStore.set(quizId, quiz);
    return quiz;
}
