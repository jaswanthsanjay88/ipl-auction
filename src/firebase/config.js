// Firebase Realtime Database config
// Replace these with your own Firebase project credentials
// Get them from: https://console.firebase.google.com/ -> Project settings -> General -> Your apps -> Firebase SDK snippet -> Config
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyPLACEHOLDER",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "ipl-auction.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://ipl-auction-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "ipl-auction",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "ipl-auction.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef",
};
