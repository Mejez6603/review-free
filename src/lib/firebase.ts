// IMPORTANT: Replace with your actual Firebase project configuration
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDlCuTlbirVTJBv8lhoQIsq3eG5_PFKJYs",
  authDomain: "review-free.firebaseapp.com",
  projectId: "review-free",
  storageBucket: "review-free.firebasestorage.app",
  messagingSenderId: "95633708854",
  appId: "1:95633708854:web:8692d2d393f481e3718597",
  measurementId: "G-70WPPX80CV"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { db };
