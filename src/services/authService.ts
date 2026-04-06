import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  getIdToken
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { User, UserRole } from '@/types';

export interface SignupData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthTokens {
  token: string;
  userId: string;
  role: UserRole;
  name: string;
  email: string;
}

// Check if Firebase is properly configured
const isFirebaseConfigured = () => {
  const config = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  return Boolean(config && config !== "AIzaSyDemoKeyForDevelopment");
};

// Store tokens in localStorage
const storeTokens = (tokens: AuthTokens) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', tokens.token);
    localStorage.setItem('userId', tokens.userId);
    localStorage.setItem('role', tokens.role);
    localStorage.setItem('name', tokens.name);
    localStorage.setItem('email', tokens.email);
  }
};

// Clear tokens from localStorage
const clearTokens = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
  }
};

// Get stored tokens
const getStoredTokens = (): AuthTokens | null => {
  if (typeof window === 'undefined') return null;
  
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  const role = localStorage.getItem('role') as UserRole;
  const name = localStorage.getItem('name');
  const email = localStorage.getItem('email');
  
  if (token && userId && role && name && email) {
    return { token, userId, role, name, email };
  }
  
  return null;
};

// Demo mode user storage
interface DemoUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: string;
}

let demoUsers: DemoUser[] = [
  { id: 'admin-1', name: 'Admin User', email: 'admin@forum.com', password: 'admin123', role: 'admin', createdAt: new Date().toISOString() },
  { id: 'owner-1', name: 'Owner User', email: 'owner@forum.com', password: 'owner123', role: 'owner', createdAt: new Date().toISOString() },
  { id: 'renter-1', name: 'Renter User', email: 'renter@forum.com', password: 'renter123', role: 'renter', createdAt: new Date().toISOString() },
];

// Firebase Auth Service
export const authService = {
  // Check if user already exists in Firestore
  async checkUserExists(email: string): Promise<boolean> {
    if (!isFirebaseConfigured()) {
      // For demo mode, check demo users
      return demoUsers.some(u => u.email === email);
    }

    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error('Error checking user existence:', error);
      return false;
    }
  },

  // Signup with Firebase Auth
  async signup(data: SignupData): Promise<{ message: string }> {
    if (!isFirebaseConfigured()) {
      // For demo mode, use backend API
      try {
        const response = await fetch('http://localhost:5000/api/users/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Failed to signup');
        }

        // Store user data in localStorage for immediate use
        const newUser = {
          id: `demo-user-${Date.now()}`,
          name: data.name,
          email: data.email,
          password: data.password, // Store password for demo validation
          role: data.role,
          createdAt: new Date().toISOString()
        };

        // Add to local demo users
        const existingUserIndex = demoUsers.findIndex(u => u.email === data.email);
        if (existingUserIndex >= 0) {
          demoUsers[existingUserIndex] = newUser;
        } else {
          demoUsers.push(newUser);
        }

        return { message: result.message };
      } catch (error: any) {
        console.error('Demo signup error:', error);
        throw new Error(error.message || 'Failed to signup');
      }
    }

    try {
      // Check if user already exists
      const userExists = await this.checkUserExists(data.email);
      if (userExists) {
        throw new Error('User already exists');
      }

      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );

      // Store user data in Firestore
      const userDoc = {
        uid: userCredential.user.uid,
        name: data.name,
        email: data.email,
        role: data.role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(doc(db, 'users', userCredential.user.uid), userDoc);

      return { message: 'User created successfully' };
    } catch (error: any) {
      console.error('Signup error:', error);
      
      if (error.code === 'auth/email-already-in-use') {
        throw new Error('Email already in use');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Password should be at least 6 characters');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Invalid email address');
      }
      
      throw new Error(error.message || 'Failed to signup');
    }
  },

  // Login with Firebase Auth
  async login(data: LoginData): Promise<User> {
    if (!isFirebaseConfigured()) {
      // For demo mode, use backend API first, then fallback to local demo users
      try {
        const response = await fetch('http://localhost:5000/api/users/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
          // Create a custom error that won't be logged to console
          const error = new Error(result.error || 'Invalid credentials') as any;
          error.status = response.status;
          error.isAuthError = true;
          throw error;
        }

        const user = result.user;
        
        // Store tokens
        const tokens = {
          token: `demo-token-${Date.now()}`,
          userId: user.id,
          role: user.role,
          name: user.name,
          email: user.email
        };
        
        storeTokens(tokens);
        return user;
      } catch (error: any) {
        // Only log to console if it's not a common auth error
        if (!error.isAuthError && error.message !== 'Invalid credentials' && error.message !== 'User not found') {
          console.error('Demo login error:', error);
        }
        
        // Fallback to local demo users if it's a connection or real error
        const user = demoUsers.find(u => u.email === data.email);
        
        if (!user) {
          throw new Error('User not found');
        }

        // Check if password matches (for demo mode)
        if (user.password !== data.password) {
          throw new Error('Invalid credentials');
        }

        const tokens = {
          token: `demo-token-${Date.now()}`,
          userId: user.id,
          role: user.role,
          name: user.name,
          email: user.email
        };
        
        storeTokens(tokens);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt
        };
      }
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );

      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      
      if (!userDoc.exists()) {
        throw new Error('User data not found');
      }

      const userData = userDoc.data() as any;
      
      // Get ID token
      const token = await getIdToken(userCredential.user);
      
      // Store tokens
      const tokens = {
        token,
        userId: userCredential.user.uid,
        role: userData.role,
        name: userData.name,
        email: userData.email
      };
      
      storeTokens(tokens);
      
      return {
        id: userCredential.user.uid,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        createdAt: userData.createdAt?.toDate()?.toISOString() || new Date().toISOString()
      };
    } catch (error: any) {
      console.error('Login error:', error);
      
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        throw new Error('Invalid credentials');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Invalid email address');
      } else if (error.code === 'auth/user-disabled') {
        throw new Error('Account disabled');
      } else if (error.code === 'auth/too-many-requests') {
        throw new Error('Too many failed attempts. Try again later');
      }
      
      throw new Error(error.message || 'Failed to login');
    }
  },

  // Logout
  async logout(): Promise<void> {
    if (!isFirebaseConfigured()) {
      // For demo mode, just clear tokens
      clearTokens();
      return;
    }

    try {
      await signOut(auth);
      clearTokens();
    } catch (error: any) {
      console.error('Logout error:', error);
      // Still clear tokens even if Firebase logout fails
      clearTokens();
    }
  },

  // Get current user from Firebase Auth
  async getCurrentUser(): Promise<User | null> {
    if (!isFirebaseConfigured()) {
      // For demo mode, check stored tokens
      const tokens = getStoredTokens();
      if (tokens) {
        return {
          id: tokens.userId,
          name: tokens.name,
          email: tokens.email,
          role: tokens.role,
          createdAt: new Date().toISOString()
        };
      }
      return null;
    }

    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        unsubscribe();
        
        if (!firebaseUser) {
          clearTokens();
          resolve(null);
          return;
        }

        try {
          // Get fresh token
          const token = await getIdToken(firebaseUser, true);
          
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          
          if (!userDoc.exists()) {
            clearTokens();
            resolve(null);
            return;
          }

          const userData = userDoc.data() as any;
          
          // Store fresh tokens
          const tokens = {
            token,
            userId: firebaseUser.uid,
            role: userData.role,
            name: userData.name,
            email: userData.email
          };
          storeTokens(tokens);
          
          resolve({
            id: firebaseUser.uid,
            name: userData.name,
            email: userData.email,
            role: userData.role,
            createdAt: userData.createdAt?.toDate()?.toISOString() || new Date().toISOString()
          });
        } catch (error) {
          console.error('Error getting user data:', error);
          clearTokens();
          resolve(null);
        }
      });
    });
  },

  // Get stored user data (for immediate UI updates)
  getStoredUser(): AuthTokens | null {
    return getStoredTokens();
  },

  // Auth state listener
  onAuthStateChanged: (callback: (user: User | null) => void) => {
    if (!isFirebaseConfigured()) {
      // For demo mode, just return null (no real-time updates)
      return () => {};
    }

    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        clearTokens();
        callback(null);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        
        if (!userDoc.exists()) {
          clearTokens();
          callback(null);
          return;
        }

        const userData = userDoc.data() as any;
        
        callback({
          id: firebaseUser.uid,
          name: userData.name,
          email: userData.email,
          role: userData.role,
          createdAt: userData.createdAt?.toDate()?.toISOString() || new Date().toISOString()
        });
      } catch (error) {
        console.error('Error in auth state listener:', error);
        clearTokens();
        callback(null);
      }
    });
  }
};
