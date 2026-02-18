import fs from 'fs/promises';
import path from 'path';
import type { Quiz, QuizEntry } from './types';

// IMPORTANT: This implementation uses a local JSON file as a database.
// This will work for local development but WILL NOT work when deployed to Vercel,
// as Vercel's serverless environment has a read-only filesystem.
// For a production app, you must use a proper database (e.g., Vercel KV, Supabase, Firebase).

const dbPath = path.join(process.cwd(), 'src', 'lib', 'placeholder-images.json');

type Db = {
    quizzes: Quiz[];
};

async function readDb(): Promise<Db> {
    try {
        const data = await fs.readFile(dbPath, 'utf-8');
        // If the file is empty or just whitespace, return a default structure
        if (!data.trim()) {
            return { quizzes: [] };
        }
        return JSON.parse(data);
    } catch (error: any) {
        // If the file doesn't exist, return a default structure
        if (error.code === 'ENOENT') {
            return { quizzes: [] };
        }
        console.error("Error reading database file:", error);
        throw new Error("Could not read from the database.");
    }
}

async function writeDb(data: Db): Promise<void> {
    try {
        await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
        console.error("Error writing to database file:", error);
        throw new Error("Could not write to the database.");
    }
}

export async function getQuiz(id: string): Promise<Quiz | undefined> {
    const db = await readDb();
    return db.quizzes.find(q => q.id === id);
}

export async function getAllQuizzes(): Promise<Quiz[]> {
    const db = await readDb();
    // Sort by createdAt descending
    return (db.quizzes || []).sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveQuiz(quizData: Omit<Quiz, 'id' | 'createdAt' | 'entries'>): Promise<Quiz> {
    const db = await readDb();
    const newQuiz: Quiz = {
        ...quizData,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        entries: [],
    };
    if (!db.quizzes) {
        db.quizzes = [];
    }
    db.quizzes.push(newQuiz);
    await writeDb(db);
    return newQuiz;
}

export async function updateQuiz(id: string, quizData: Omit<Quiz, 'id' | 'createdAt' | 'entries'>): Promise<Quiz | undefined> {
    const db = await readDb();
    const quizIndex = db.quizzes.findIndex(q => q.id === id);
    if (quizIndex === -1) {
        return undefined;
    }
    
    // Preserve original createdAt and entries
    const updatedQuiz: Quiz = {
        ...db.quizzes[quizIndex],
        ...quizData,
    };

    db.quizzes[quizIndex] = updatedQuiz;
    await writeDb(db);
    return updatedQuiz;
}

export async function addQuizEntry(quizId: string, entryData: Omit<QuizEntry, 'id' | 'completedAt'>): Promise<void> {
    const db = await readDb();
    const quiz = db.quizzes.find(q => q.id === quizId);

    if (!quiz) {
        console.error(`Quiz with id ${quizId} not found.`);
        return;
    }
    
    const newEntry: QuizEntry = {
        ...entryData,
        id: crypto.randomUUID(),
        completedAt: Date.now(),
    };

    if (!quiz.entries) {
        quiz.entries = [];
    }
    quiz.entries.push(newEntry);
    
    await writeDb(db);
}
