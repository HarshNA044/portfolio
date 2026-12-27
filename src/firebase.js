import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

const localConfigModules = import.meta.glob('../firebase-applet-config.json', { eager: true });
const localModule = localConfigModules['../firebase-applet-config.json'];
const localConfig = localModule?.default || localModule || {};

const envConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
    firestoreDatabaseId: import.meta.env.VITE_FIREBASE_DATABASE_ID || '',
};

const hasEnvConfig = Boolean(envConfig.apiKey && envConfig.projectId && envConfig.appId);
const firebaseConfig = hasEnvConfig ? envConfig : localConfig;

export const isFirebaseConfigured = Boolean(firebaseConfig?.apiKey && firebaseConfig?.projectId);

let app = null;
let dbInstance = null;
let authInstance = null;
let providerInstance = null;

if (isFirebaseConfigured) {
    try {
        app = initializeApp(firebaseConfig);
        dbInstance = firebaseConfig.firestoreDatabaseId
            ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
            : getFirestore(app);
        authInstance = getAuth(app);
        providerInstance = new GoogleAuthProvider();
        providerInstance.setCustomParameters({ prompt: 'select_account' });
    }
    catch (error) {
        console.error('Failed to initialize Firebase. Check your VITE_FIREBASE_* environment variables.', error);
    }
}
else {
    console.warn('Firebase configuration is missing. Set VITE_FIREBASE_* environment variables to enable live sync and admin sign-in.');
}

export const db = dbInstance;
export const auth = authInstance;
export const googleProvider = providerInstance;

export const ADMIN_EMAIL = 'harshna63@gmail.com';

export const OperationType = Object.freeze({
    CREATE: 'create',
    UPDATE: 'update',
    DELETE: 'delete',
    LIST: 'list',
    GET: 'get',
    WRITE: 'write',
});

export function handleFirestoreError(error, operationType, path) {
    const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
            userId: auth?.currentUser?.uid,
            email: auth?.currentUser?.email,
            emailVerified: auth?.currentUser?.emailVerified,
            isAnonymous: auth?.currentUser?.isAnonymous,
            tenantId: auth?.currentUser?.tenantId,
            providerInfo: auth?.currentUser?.providerData?.map((provider) => ({
                providerId: provider.providerId,
                email: provider.email,
            })) || [],
        },
        operationType,
        path,
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
    if (!db)
        return;
    try {
        await getDocFromServer(doc(db, 'test', 'connection'));
    }
    catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
            console.error('Please check your Firebase configuration.');
        }
    }
}

testConnection();
