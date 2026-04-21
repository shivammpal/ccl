import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDJ8BwX1ps-LoMiH27EwlJKyMnyUHZM2PI",
  authDomain: "ccltest-27ae6.firebaseapp.com",
  projectId: "ccltest-27ae6",
  storageBucket: "ccltest-27ae6.firebasestorage.app",
  messagingSenderId: "122852127629",
  appId: "1:122852127629:web:0618f846f40d3f74fd43c4",
  measurementId: "G-JBH2XPL5J9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
