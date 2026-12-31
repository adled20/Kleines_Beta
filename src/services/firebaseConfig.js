import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyD-NytlS__wgLW7ZcMOn3815eoTT15DbO4",
  authDomain: "kleines-beta.firebaseapp.com",
  projectId: "kleines-beta",
  storageBucket: "kleines-beta.firebasestorage.app",
  messagingSenderId: "382205949723",
  appId: "1:382205949723:web:6af1d7c099dafdc14905be",
  measurementId: "G-EN4TBNEGV9"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
