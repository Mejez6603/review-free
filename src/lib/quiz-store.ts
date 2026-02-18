import { db } from './firebase';
import { collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, query, orderBy } from 'firebase/firestore';
import type { Quiz, QuizEntry } from './types';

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
            title: data.title || 'Untitled Quiz',
            multipleChoiceQuestions: data.multipleChoiceQuestions || [],
            trueFalseQuestions: data.trueFalseQuestions || [],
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
                title: data.title || 'Untitled Quiz',
                multipleChoiceQuestions: data.multipleChoiceQuestions || [],
                trueFalseQuestions: data.trueFalseQuestions || [],
                createdAt: createdAt,
                entries: [] 
            } as Quiz);
        } catch (error) {
            console.error(`[App Prototyper] Failed to process quiz document ${doc.id}. Skipping.`, error);
        }
    }
    return quizzes;
}

export async function saveQuiz(quizData: Omit<Quiz, 'id' | 'createdAt' | 'entries'>): Promise<Quiz> {
    const newQuizData = {
        ...quizData,
        createdAt: new Date(),
    };
    const docRef = await addDoc(quizzesCollection, newQuizData);
    return {
        ...newQuizData,
        id: docRef.id,
        entries: [],
    };
}

export async function updateQuiz(id: string, quizData: Omit<Quiz, 'id' | 'createdAt' | 'entries'>): Promise<Quiz | undefined> {
    const docRef = doc(db, 'quizzes', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
        return undefined;
    }
    
    // We only update the core quiz data, not entries or createdAt.
    await updateDoc(docRef, quizData);
    
    const data = docSnap.data();
    const createdAt = parseFirestoreDate(data.createdAt);

    return {
        id: id,
        title: quizData.title || data.title || 'Untitled Quiz',
        multipleChoiceQuestions: quizData.multipleChoiceQuestions || data.multipleChoiceQuestions || [],
        trueFalseQuestions: quizData.trueFalseQuestions || data.trueFalseQuestions || [],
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
