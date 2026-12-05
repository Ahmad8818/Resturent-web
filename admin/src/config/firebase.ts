import { initializeApp } from '@firebase/app';
import { getAuth, GoogleAuthProvider } from '@firebase/auth';
import { publicSite } from '../../../shared/publicSite';

const firebaseConfig = publicSite.firebase ?? {
    apiKey: import.meta.env.VITE_FIREBASE_APP_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_APP_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_APP_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_APP_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_APP_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_APP_ID,
};

// Initialize Firebase
const app = firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
    ? initializeApp(firebaseConfig)
    : null;

// Initialize Auth and Provider
export const auth = app ? getAuth(app) : null;
export const googleProvider = new GoogleAuthProvider();

export default app;
