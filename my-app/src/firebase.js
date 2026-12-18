import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// A fresh checkout and the example configuration both support guest play.
const app = firebaseConfig.apiKey && firebaseConfig.apiKey !== 'demo-local-preview' && firebaseConfig.projectId
  ? initializeApp(firebaseConfig) : null

export const auth = app && getAuth(app)
export const db = app && getFirestore(app)
export const storage = app && getStorage(app)
