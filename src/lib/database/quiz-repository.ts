import { db } from '@/lib/database/firebase-client';
import { collection, doc, getDoc, getDocs, addDoc, query, orderBy, writeBatch, serverTimestamp, type DocumentData, type WriteBatch } from 'firebase/firestore';
import type { Quiz, QuizContent, QuizEntry } from '@/lib/quiz/types';

// A robust function to parse date values from Firestore
function parseFirestoreDate(rawDate: any): Date {
    if (!rawDate) return new Date(0); // Default to epoch if null/undefined
    // Handle Firestore Timestamp
    if (rawDate.toDate && typeof rawDate.toDate === 'function') {
        return rawDate.toDate();
    }
    // Handle JS Date object
    if (rawDate instanceof Date) {
        return rawDate;
    }
    // Handle ISO strings or numbers
    const parsedDate = new Date(rawDate);
    if (!isNaN(parsedDate.getTime())) {
        return parsedDate;
    }
    // Fallback for any other format
    return new Date(0);
}

// Older quizzes lack some fields, so every field gets a safe default.
function parseQuizFields(data: DocumentData) {
    return {
        title: String(data.title || 'Untitled Quiz'),
        subject: typeof data.subject === 'string' ? data.subject : '',
        tags: Array.isArray(data.tags) ? data.tags.filter(tag => typeof tag === 'string') : [],
        multipleChoiceQuestions: data.multipleChoiceQuestions || [],
        trueFalseQuestions: data.trueFalseQuestions || [],
        identificationQuestions: data.identificationQuestions || [],
    };
}

const quizzesCollection = collection(db, 'quizzes');

export async function getQuiz(id: string): Promise<Quiz | undefined> {
    const docRef = doc(db, 'quizzes', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        
        const createdAt = parseFirestoreDate(data.createdAt);

        const entriesCollection = collection(docRef, 'entries');
        const entriesSnap = await getDocs(entriesCollection);
        const entries = entriesSnap.docs.map(entryDoc => {
            const entryData = entryDoc.data();
            const completedAt = parseFirestoreDate(entryData.completedAt);

            return { 
                id: entryDoc.id,
                username: entryData.username || 'Anonymous',
                score: entryData.score ?? 0,
                totalQuestions: entryData.totalQuestions ?? 0,
                timeTakenMs: entryData.timeTakenMs ?? 0,
                completedAt: completedAt,
             } as QuizEntry
        });
        
        return { 
            id: docSnap.id, 
            ...parseQuizFields(data),
            createdAt: createdAt,
            entries
        } as Quiz;
    } else {
        return undefined;
    }
}

export async function getAllQuizzes(): Promise<Quiz[]> {
    const q = query(quizzesCollection, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const quizzes: Quiz[] = [];
    for (const doc of snapshot.docs) {
        try {
            const data = doc.data();
            const createdAt = parseFirestoreDate(data.createdAt);

            quizzes.push({ 
                id: doc.id,
                ...parseQuizFields(data),
                createdAt: createdAt,
                entries: [] 
            } as Quiz);
        } catch (error) {
            console.error(`[App Prototyper] Failed to process quiz document ${doc.id}. Skipping.`, error);
        }
    }
    return quizzes;
}

// See firestore.rules: every change to a quiz must include this proof in the same batch.
// The database rejects the whole batch if the key is wrong.
function addOwnerProof(batch: WriteBatch, quizId: string, editKey: string) {
    batch.set(doc(db, 'quizzes', quizId, 'private', 'owner'), { key: editKey, at: serverTimestamp() });
}

function createEditKey(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function isPermissionDenied(error: unknown): boolean {
    return (error as { code?: unknown } | null)?.code === 'permission-denied';
}

export async function saveQuiz(quizData: QuizContent): Promise<{ quiz: Quiz; editKey: string }> {
    const newQuizData = {
        ...quizData,
        createdAt: new Date(),
    };
    const docRef = doc(quizzesCollection);
    const editKey = createEditKey();

    const batch = writeBatch(db);
    batch.set(docRef, newQuizData);
    addOwnerProof(batch, docRef.id, editKey);
    await batch.commit();

    return {
        quiz: { ...parseQuizFields(newQuizData), createdAt: newQuizData.createdAt, id: docRef.id, entries: [] },
        editKey,
    };
}

/** Checks an edit key without changing the quiz. */
export async function verifyEditKey(id: string, editKey: string): Promise<boolean> {
    const batch = writeBatch(db);
    addOwnerProof(batch, id, editKey);
    try {
        await batch.commit();
        return true;
    } catch (error) {
        if (isPermissionDenied(error)) return false;
        throw error;
    }
}

export async function deleteQuiz(id: string, editKey: string): Promise<void> {
    const docRef = doc(db, 'quizzes', id);

    // Firestore does not delete a document's subcollections, so remove the results first.
    // The groups are small because Firestore limits how many documents rules may look up per batch.
    const entries = (await getDocs(collection(docRef, 'entries'))).docs;
    for (let start = 0; start < entries.length; start += 15) {
        const batch = writeBatch(db);
        addOwnerProof(batch, id, editKey);
        entries.slice(start, start + 15).forEach(entry => batch.delete(entry.ref));
        await batch.commit();
    }

    // The hidden owner document stays behind on purpose: it keeps this quiz ID from being reused.
    const batch = writeBatch(db);
    addOwnerProof(batch, id, editKey);
    batch.delete(docRef);
    await batch.commit();
}

export async function updateQuiz(id: string, quizData: QuizContent, editKey: string): Promise<Quiz | undefined> {
    const docRef = doc(db, 'quizzes', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
        return undefined;
    }
    
    // We only update the core quiz data, not entries or createdAt.
    const batch = writeBatch(db);
    addOwnerProof(batch, id, editKey);
    batch.update(docRef, quizData);
    await batch.commit();
    
    const data = docSnap.data();
    const createdAt = parseFirestoreDate(data.createdAt);

    return {
        id: id,
        ...parseQuizFields({ ...data, ...quizData }),
        createdAt: createdAt,
        entries: [], // Not returning entries on update for efficiency
    };
}

export async function addQuizEntry(quizId: string, entryData: Omit<QuizEntry, 'id' | 'completedAt'>): Promise<void> {
    const quizDocRef = doc(db, 'quizzes', quizId);
    const entriesCollection = collection(quizDocRef, 'entries');
    
    const newEntry = {
        ...entryData,
        completedAt: new Date(),
    };

    await addDoc(entriesCollection, newEntry);
}
