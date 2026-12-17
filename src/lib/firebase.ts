import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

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

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

let analytics: any = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) analytics = getAnalytics(app);
  });
}

export const db = getFirestore(app);
export { app, analytics };
