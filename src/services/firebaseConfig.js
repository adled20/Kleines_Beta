export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyD-NytlS__wgLW7ZcMOn3815eoTT15Db04",
  authDomain: "kleines-beta.firebaseapp.com",
  projectId: "kleines-beta",
  storageBucket: "kleines-beta.firebasestorage.app",
  messagingSenderId: "382205949723",
  appId: "1:382205949723:web:6af1d7c099dafdc14905be",
  measurementId: "G-EN4TBNEGV9"
};

export const IS_FIREBASE_CONFIGURED = Boolean(
  FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId
);

let dbInstance = null;

export async function getFirestoreDb() {
  if (!IS_FIREBASE_CONFIGURED) return null;
  if (dbInstance) return dbInstance;

  const { initializeApp } = await import(
    'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js'
  );
  const {
    initializeFirestore,
    persistentLocalCache,
    persistentMultipleTabManager
  } = await import(
    'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js'
  );

  const app = initializeApp(FIREBASE_CONFIG);
  dbInstance = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  });
  return dbInstance;
}
