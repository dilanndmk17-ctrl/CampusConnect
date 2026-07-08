import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCxW9O8Qo7MbLsZtCX31X_baQ1CA8mkjPA',
  authDomain: 'campusconnect-1d7af.firebaseapp.com',
  projectId: 'campusconnect-1d7af',
  storageBucket: 'campusconnect-1d7af.firebasestorage.app',
  messagingSenderId: '1002484269',
  appId: '1:1002484269:ios:0b4debe16065fe12dd7ea4',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;