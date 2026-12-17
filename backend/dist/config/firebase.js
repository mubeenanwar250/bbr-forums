"use strict";
<<<<<<< HEAD
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminDb = exports.adminAuth = exports.db = void 0;
const admin = __importStar(require("firebase-admin"));
const app_1 = require("firebase/app");
const firestore_1 = require("firebase/firestore");
// Client configuration (for some internal uses if needed)
const firebaseConfig = {
    apiKey: "AIzaSyAwb-QY__lOIpndMo_uEzEajI6MiW1M7Wo",
=======
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const app_1 = require("firebase/app");
const firestore_1 = require("firebase/firestore");
const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY || "AIzaSyAwb-QY__lOIpndMo_uEzEajI6MiW1M7Wo",
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
    authDomain: "forum-platform.firebaseapp.com",
    databaseURL: "https://forum-platform-default-rtdb.firebaseio.com",
    projectId: "forum-platform",
    storageBucket: "forum-platform.firebasestorage.app",
    messagingSenderId: "899947688987",
    appId: "1:899947688987:web:31c931b60f37b43e43b4be",
};
<<<<<<< HEAD
// Initialize Client SDK
const app = !(0, app_1.getApps)().length ? (0, app_1.initializeApp)(firebaseConfig) : (0, app_1.getApp)();
// Export Firestore client instance (needed by some routes)
exports.db = (0, firestore_1.getFirestore)(app);
// Initialize Admin SDK
// This allows administrative actions like deleting users from Auth
if (admin.apps.length === 0) {
    admin.initializeApp({
        projectId: "forum-platform",
        databaseURL: "https://forum-platform-default-rtdb.firebaseio.com",
    });
}
exports.adminAuth = admin.auth();
exports.adminDb = admin.database();
exports.default = app;
=======
const app = !(0, app_1.getApps)().length ? (0, app_1.initializeApp)(firebaseConfig) : (0, app_1.getApp)();
exports.db = (0, firestore_1.getFirestore)(app);
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
