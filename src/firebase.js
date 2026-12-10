import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCJTw1uqybNsYDa93aAw53Bo5wBNcQ3j98",
  authDomain: "tienda-crochet-sara.firebaseapp.com",
  projectId: "tienda-crochet-sara",
  storageBucket: "tienda-crochet-sara.firebasestorage.app",
  messagingSenderId: "898543945504",
  appId: "1:898543945504:web:da154f8dd6881968e37945"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Base de datos
export const db = getFirestore(app);

// Autenticación
export const auth = getAuth(app);

export default app;