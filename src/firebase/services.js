// Firebase services — initialized once, shared across the app
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
} from 'firebase/auth';
import { getDatabase, ref, onValue, set, get, push, remove, serverTimestamp as rtdbServerTimestamp } from 'firebase/database';
import { getFirestore, doc, setDoc, getDoc, updateDoc, runTransaction, serverTimestamp } from 'firebase/firestore';

import { firebaseConfig } from './config.js';

let app = null;
let auth = null;
let db = null;      // Realtime Database
let firestore = null; // Firestore
let initPromise = null;

export const ensureFirebase = async () => {
  if (app) return { app, auth, db, firestore };
  if (!initPromise) {
    const hasConfig = firebaseConfig.apiKey && firebaseConfig.projectId;
    if (!hasConfig) {
      // Firebase not configured — degrade gracefully to local mode
      initPromise = Promise.resolve(null);
    } else {
      initPromise = (async () => {
        try {
          app = initializeApp(firebaseConfig);
          auth = getAuth(app);
          db = getDatabase(app);
          firestore = getFirestore(app);
          // Sign in anonymously if no user
          await new Promise((resolve) => {
            onAuthStateChanged(auth, (user) => {
              if (!user) {
                signInAnonymously(auth).then(resolve).catch(resolve);
              } else {
                resolve();
              }
            });
          });
        } catch (err) {
          // Firebase init failed — degrade gracefully
          app = auth = db = firestore = null;
        }
      })();
    }
  }
  await initPromise;
  return { app, auth, db, firestore };
};

export const signInAnon = async () => {
  await ensureFirebase();
  if (!auth) return null;
  return signInAnonymously(auth);
};

export const signInWithGoogle = async () => {
  await ensureFirebase();
  if (!auth) return null;
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
};

export const signOut = async () => {
  await ensureFirebase();
  if (!auth) return;
  return auth.signOut();
};

export { onAuthStateChanged };

// Realtime Database helpers (for live presence & auction state)
export const rtdbRef = (path) => db ? ref(db, path) : null;
export const rtdbOnValue = (path, callback) => db ? onValue(ref(db, path), callback) : () => {};
export const rtdbSet = (path, value) => db ? set(ref(db, path), value) : Promise.resolve();
export const rtdbGet = (path) => db ? get(ref(db, path)) : Promise.resolve({ exists: () => false, val: () => null });
export const rtdbPush = (path, value) => db ? push(ref(db, path), value) : Promise.resolve();
export const rtdbRemove = (path) => db ? remove(ref(db, path)) : Promise.resolve();
export { rtdbServerTimestamp };
export { rtdbServerTimestamp as serverTimestamp };

// Firestore helpers (for persistent auction data, audit logs, results)
export const fsDoc = (collection, id) => firestore ? doc(firestore, collection, id) : null;
export const fsSetDoc = (docRef, data) => firestore ? setDoc(docRef, data, { merge: true }) : Promise.resolve();
export const fsGetDoc = (docRef) => firestore ? getDoc(docRef) : Promise.resolve({ exists: () => false, data: () => ({}) });
export const fsUpdateDoc = (docRef, data) => firestore ? updateDoc(docRef, data) : Promise.resolve();
export const fsRunTransaction = (transactionFn) => firestore ? runTransaction(firestore, transactionFn) : Promise.resolve();
export const fsServerTimestamp = serverTimestamp;
