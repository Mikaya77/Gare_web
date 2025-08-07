// src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyD1x-gJYYvZpmffh9yXg8uftWi5KGY0Pug",
  authDomain: "gareweb-f32af.firebaseapp.com",
  projectId: "gareweb-f32af",
  storageBucket: "gareweb-f32af.appspot.com",
  messagingSenderId: "523015420613",
  appId: "1:523015420613:web:dd4d7c8073347318074eac"
};

// Initialise Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
export const storage = getStorage(app);
