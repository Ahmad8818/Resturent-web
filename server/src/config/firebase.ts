import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const firebaseProjectId = process.env.FIREBASE_PROJECT_ID;
const firebaseClientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const firebasePrivateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!firebaseProjectId || !firebaseClientEmail || !firebasePrivateKey) {
    console.warn('Firebase Admin SDK: Environment variables are missing. Google Auth might fail.');
} else {
    try {
        initializeApp({
            credential: cert({
                projectId: firebaseProjectId,
                clientEmail: firebaseClientEmail,
                privateKey: firebasePrivateKey,
            }),
        });
        console.log('Firebase Admin SDK initialized successfully.');
    } catch {
        throw new Error('Firebase Admin SDK could not initialize using the configured service identity.');
    }
}

export { getAuth };
