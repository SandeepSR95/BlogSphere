import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB6Lrf5T40dCCaoH73giOuLWM2lGOyrPBI",
  authDomain: "bloggingplatform-9fd40.firebaseapp.com",
  projectId: "bloggingplatform-9fd40",
  storageBucket: "bloggingplatform-9fd40.firebasestorage.app",
  messagingSenderId: "73ebase/firestore";

const firebaseConfig = {
  ,
  authDomain: "bloggingplatform-a2651.firebaseapp.com",
  projectId: "bloggingplatform-a2651",
  storageBucket: "bloggingplatform-a2651.firebasestorage.app",
  messagingSenderId: "557075203422",
  appId: "1:557075203422:web:e9252fe8cfcb5f3d333bcf"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
