import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "",
  authDomain: "bloggingplatform-9fd40.firebaseapp.com",
  projectId: "bloggingplatform-9fd40",
  storageBucket: "bloggingplatform-9fd40.firebasestorage.app",
  messagingSenderId: "735071823391",
  appId: "1:735071823391:web:750e069a0ecd72a628d72a"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
