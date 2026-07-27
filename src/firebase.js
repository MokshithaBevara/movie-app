import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC5fKgrNV5OeF_fAwYuNG9uY16OD8kEjv0",
  authDomain: "movie-app-1c63d.firebaseapp.com",
  projectId: "movie-app-1c63d",
  storageBucket: "movie-app-1c63d.firebasestorage.app",
  messagingSenderId: "696409602364",
  appId: "1:696409602364:web:8c5a6f67afd21987348639",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);