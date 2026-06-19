import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseConfig } from './config';

const isNew = getApps().length === 0;
const app   = isNew ? initializeApp(firebaseConfig) : getApp();

// Auth with AsyncStorage persistence so session survives app restarts
export const auth = isNew
  ? initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })
  : getAuth(app);

// Firestore
export const db = isNew
  ? initializeFirestore(app, { experimentalForceLongPolling: true } as any)
  : getFirestore(app);

// Storage
export const storage = getStorage(app);
