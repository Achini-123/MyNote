// firebase.js

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// ✅ Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBGTp6aV2q3TH7oAlD803gDtHztdChI5Rg",
  authDomain: "mynote-f1e6b.firebaseapp.com",
  projectId: "mynote-f1e6b",
  storageBucket: "mynote-f1e6b.firebasestorage.app",
  messagingSenderId: "114478446025",
  appId: "1:114478446025:web:6567e18498126c27c7e418"
};

// ✅ Initialize once
const app = initializeApp(firebaseConfig);

// ✅ Initialize services
const auth = getAuth(app);
const db = getFirestore(app);

// ✅ Export
export { app, auth, db };
