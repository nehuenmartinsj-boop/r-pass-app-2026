import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBuYXDt-QjwI1eqD4_xEJnbb2tqTiOlakY",
  authDomain: "r-pass-16768.firebaseapp.com",
  projectId: "r-pass-16768",
  storageBucket: "r-pass-16768.firebasestorage.app",
  messagingSenderId: "981312869522",
  appId: "1:981312869522:web:1a2967cd69e6a755c2c24b",
  measurementId: "G-7KTE9FERRZ"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const appId = "r-pass-dgac";
