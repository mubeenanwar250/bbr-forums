import * as admin from 'firebase-admin';
import { readFileSync } from 'fs';

// Initialize Firebase Admin SDK (singleton)
if (admin.apps.length === 0) {
  try {
    // Use service account key file
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json';
    const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id,
      databaseURL: "https://forum-platform-default-rtdb.firebaseio.com",
    });
    
    console.log('Firebase Admin SDK initialized successfully with service account');
  } catch (error) {
    console.error('Failed to initialize Firebase Admin SDK:', error);
    console.error('Make sure serviceAccountKey.json exists in the project root');
    throw error;
  }
}

export const adminAuth = admin.auth();
export const adminDb = admin.database();
