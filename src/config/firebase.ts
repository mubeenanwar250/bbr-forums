import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';

// Real Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAwb-QY__lOIpndMo_uEzEajI6MiW1M7Wo",
  authDomain: "forum-platform.firebaseapp.com",
  databaseURL: "https://forum-platform-default-rtdb.firebaseio.com",
  projectId: "forum-platform",
  storageBucket: "forum-platform.firebasestorage.app",
  messagingSenderId: "899947688987",
  appId: "1:899947688987:web:31c931b60f37b43e43b4be",
  measurementId: "G-PWFFS6LDYH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);

export default app;
