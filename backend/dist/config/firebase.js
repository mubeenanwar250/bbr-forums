"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const app_1 = require("firebase/app");
const firestore_1 = require("firebase/firestore");
const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY || "AIzaSyAwb-QY__lOIpndMo_uEzEajI6MiW1M7Wo",
    authDomain: "forum-platform.firebaseapp.com",
    databaseURL: "https://forum-platform-default-rtdb.firebaseio.com",
    projectId: "forum-platform",
    storageBucket: "forum-platform.firebasestorage.app",
    messagingSenderId: "899947688987",
    appId: "1:899947688987:web:31c931b60f37b43e43b4be",
};
const app = !(0, app_1.getApps)().length ? (0, app_1.initializeApp)(firebaseConfig) : (0, app_1.getApp)();
exports.db = (0, firestore_1.getFirestore)(app);
