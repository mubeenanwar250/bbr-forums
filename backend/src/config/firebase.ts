import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "AIzaSyAwb-QY__lOIpndMo_uEzEajI6MiW1M7Wo",
  authDomain: "forum-platform.firebaseapp.com",
  databaseURL: "https://forum-platform-default-rtdb.firebaseio.com",
  projectId: "forum-platform",
  storageBucket: "forum-platform.firebasestorage.app",
  messagingSenderId: "899947688987",
  appId: "1:899947688987:web:31c931b60f37b43e43b4be",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
