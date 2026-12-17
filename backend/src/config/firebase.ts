import * as admin from 'firebase-admin';
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Client configuration (for some internal uses if needed)
const firebaseConfig = {
  apiKey: "AIzaSyAwb-QY__lOIpndMo_uEzEajI6MiW1M7Wo",
  authDomain: "forum-platform.firebaseapp.com",
  databaseURL: "https://forum-platform-default-rtdb.firebaseio.com",
  projectId: "forum-platform",
  storageBucket: "forum-platform.firebasestorage.app",
  messagingSenderId: "899947688987",
  appId: "1:899947688987:web:31c931b60f37b43e43b4be",
};

// Initialize Client SDK
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Export Firestore client instance (needed by some routes)
export const db = getFirestore(app);

// Initialize Admin SDK
// This allows administrative actions like deleting users from Auth
if (admin.apps.length === 0) {
    admin.initializeApp({
        projectId: "forum-platform",
        databaseURL: "https://forum-platform-default-rtdb.firebaseio.com",
    });
}

export const adminAuth = admin.auth();
export const adminDb = admin.database();

export default app;
