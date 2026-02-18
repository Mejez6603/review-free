import { collection, addDoc, getDocs, getDoc, doc, updateDoc, query, orderBy, serverTimestamp, Timestamp, arrayUnion } from 'firebase/firestore';
import { db } from './firebase'; // Import the firestore instance
import type { Quiz, QuizEntry } from './types';

const quizzesCollection = collection(db, 'quizzes');

function quizFromDoc(docSnapshot: any): Quiz {
    const data = docSnapshot.data();
    return {
        id: docSnapshot.id,
        title: data.title,
        multipleChoiceQuestions: data.multipleChoiceQuestions || [],
        trueFalseQuestions: data.trueFalseQuestions || [],
        createdAt: (data.createdAt as Timestamp)?.toMillis() || Date.now(),
        // Firestore Timestamps in arrays need to be converted
        entries: (data.entries || []).map((e: any) => ({
            ...e,
            completedAt: (e.completedAt as Timestamp)?.toMillis() || e.completedAt || Date.now(),
        })),
    };
}


export async function getQuiz(id: string): Promise<Quiz | undefined> {
    const docRef = doc(db, 'quizzes', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return quizFromDoc(docSnap);
    }
    return undefined;
}

export async function getAllQuizzes(): Promise<Quiz[]> {
    const q = query(quizzesCollection, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(quizFromDoc);
}

export async function saveQuiz(quizData: Omit<Quiz, 'id' | 'createdAt' | 'entries'>): Promise<Quiz> {
    const newQuizData = {
        ...quizData,
        createdAt: serverTimestamp(),
        entries: [],
    };
    const docRef = await addDoc(quizzesCollection, newQuizData);
    
    // Fetch the document to get the server-generated timestamp
    const newDoc = await getDoc(docRef);
    return quizFromDoc(newDoc);
}

export async function updateQuiz(id: string, quizData: Omit<Quiz, 'id' | 'createdAt' | 'entries'>): Promise<Quiz | undefined> {
    const docRef = doc(db, 'quizzes', id);
    await updateDoc(docRef, {
        title: quizData.title,
        multipleChoiceQuestions: quizData.multipleChoiceQuestions,
        trueFalseQuestions: quizData.trueFalseQuestions,
    });
    return getQuiz(id);
}


export async function addQuizEntry(quizId: string, entryData: Omit<QuizEntry, 'id' | 'completedAt'>): Promise<void> {
    const quizRef = doc(db, 'quizzes', quizId);
    
    const newEntry = {
        ...entryData,
        id: crypto.randomUUID(),
        completedAt: serverTimestamp(),
    };

    // Atomically add a new entry to the "entries" array field.
    await updateDoc(quizRef, {
        entries: arrayUnion(newEntry)
    });
}
