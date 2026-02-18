import { db } from './firebase';
import { collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, query, orderBy } from 'firebase/firestore';
import type { Quiz, QuizEntry } from './types';

// IMPORTANT: This implementation now uses Firebase Firestore.
// You must have a Firebase project set up and the configuration
// filled out in src/lib/firebase.ts for this to work.

const quizzesCollection = collection(db, 'quizzes');

export async function getQuiz(id: string): Promise<Quiz | undefined> {
    const docRef = doc(db, 'quizzes', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        
        const createdAtRaw = data.createdAt;
        const createdAt = createdAtRaw?.toDate ? createdAtRaw.toDate() : new Date(createdAtRaw || 0);

        const entriesCollection = collection(docRef, 'entries');
        const entriesSnap = await getDocs(entriesCollection);
        const entries = entriesSnap.docs.map(entryDoc => {
            const entryData = entryDoc.data();
            const completedAtRaw = entryData.completedAt;
            const completedAt = completedAtRaw?.toDate ? completedAtRaw.toDate() : new Date(completedAtRaw || 0);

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
        const data = doc.data();
        const createdAtRaw = data.createdAt;
        const createdAt = createdAtRaw?.toDate ? createdAtRaw.toDate() : new Date(createdAtRaw || 0);

        // We are not fetching entries for the list view to save reads.
        quizzes.push({ 
            id: doc.id,
            title: data.title || 'Untitled Quiz',
            multipleChoiceQuestions: data.multipleChoiceQuestions || [],
            trueFalseQuestions: data.trueFalseQuestions || [],
            createdAt: createdAt,
            entries: [] 
        } as Quiz);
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
    const createdAtRaw = data.createdAt;
    const createdAt = createdAtRaw?.toDate ? createdAtRaw.toDate() : new Date(createdAtRaw || 0);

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
