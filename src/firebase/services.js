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
  return signInAnonymously(auth);
};

export const signInWithGoogle = async () => {
  await ensureFirebase();
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
};

export const signOut = async () => {
  await ensureFirebase();
  return auth.signOut();
};

export { onAuthStateChanged };

// Realtime Database helpers (for live presence & auction state)
export const rtdbRef = (path) => ref(db, path);
export const rtdbOnValue = (path, callback) => onValue(ref(db, path), callback);
export const rtdbSet = (path, value) => set(ref(db, path), value);
export const rtdbGet = (path) => get(ref(db, path));
export const rtdbPush = (path, value) => push(ref(db, path), value);
export const rtdbRemove = (path) => remove(ref(db, path));
export { rtdbServerTimestamp };
export { rtdbServerTimestamp as serverTimestamp };

// Firestore helpers (for persistent auction data, audit logs, results)
export const fsDoc = (collection, id) => doc(firestore, collection, id);
export const fsSetDoc = (docRef, data) => setDoc(docRef, data, { merge: true });
export const fsGetDoc = (docRef) => getDoc(docRef);
export const fsUpdateDoc = (docRef, data) => updateDoc(docRef, data);
export const fsRunTransaction = (transactionFn) => runTransaction(firestore, transactionFn);
export const fsServerTimestamp = serverTimestamp;
