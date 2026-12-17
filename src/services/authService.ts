import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  getIdToken
} from 'firebase/auth';
import { auth, rtdb } from '@/config/firebase';
import { ref, set, get, child, update, remove } from 'firebase/database';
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

// Firebase Auth Service
export const authService = {
  // Check if user already exists
  async checkUserExists(email: string): Promise<boolean> {
    try {
      const dbRef = ref(rtdb);
      const snapshot = await get(child(dbRef, 'users'));
      if (snapshot.exists()) {
        const users = snapshot.val();
        return Object.values(users).some((u: any) => u.email === email);
      }
      return false;
    } catch (error) {
      console.error('Error checking user existence:', error);
      return false;
    }
  },

  // Signup with Firebase Auth
  async signup(data: SignupData): Promise<{ message: string }> {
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

      // Store user data in Realtime Database
      const userRef = ref(rtdb, `users/${userCredential.user.uid}`);
      const userDoc = {
        id: userCredential.user.uid,
        uid: userCredential.user.uid,
        name: data.name,
        email: data.email,
        role: data.role,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      await set(userRef, userDoc);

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
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );

      // Get user data from Realtime Database
      const userRef = ref(rtdb, `users/${userCredential.user.uid}`);
      const userSnapshot = await get(userRef);
      
      let userData: any;

      if (!userSnapshot.exists()) {
        // User exists in Firebase Auth but not in RTDB (e.g. created via Firebase Console).
        // Auto-create a profile so they can log in successfully.
        const emailName = data.email.split('@')[0];
        // Guess role from email prefix for convenience
        let guessedRole: 'admin' | 'owner' | 'renter' = 'renter';
        if (emailName.includes('admin')) guessedRole = 'admin';
        else if (emailName.includes('owner')) guessedRole = 'owner';

        userData = {
          id: userCredential.user.uid,
          uid: userCredential.user.uid,
          name: emailName,
          email: data.email,
          role: guessedRole,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await set(userRef, userData);
      } else {
        userData = userSnapshot.val();
      }

      // Get ID token
      const token = await getIdToken(userCredential.user);
      
      // Store tokens for persistence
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
        createdAt: userData.createdAt || new Date().toISOString()
      };
    } catch (error: any) {
      console.error('Login error:', error);
      
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        throw new Error('Invalid email or password');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Invalid email address');
      } else if (error.code === 'auth/user-disabled') {
        throw new Error('Account disabled');
      }
      
      throw new Error(error.message || 'Failed to login');
    }
  },

  // Logout
  async logout(): Promise<void> {
    try {
      await signOut(auth);
      clearTokens();
    } catch (error: any) {
      console.error('Logout error:', error);
      clearTokens();
    }
  },

  // Get current session user
  async getCurrentUser(): Promise<User | null> {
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
          
          // Get user data from Realtime Database
          const userRef = ref(rtdb, `users/${firebaseUser.uid}`);
          const userSnapshot = await get(userRef);
          
          let userData: any;
          if (!userSnapshot.exists()) {
            // Auto-create profile for users who exist in Auth but not in RTDB
            const emailName = (firebaseUser.email || 'user').split('@')[0];
            let guessedRole: 'admin' | 'owner' | 'renter' = 'renter';
            if (emailName.includes('admin')) guessedRole = 'admin';
            else if (emailName.includes('owner')) guessedRole = 'owner';
            userData = {
              id: firebaseUser.uid,
              uid: firebaseUser.uid,
              name: emailName,
              email: firebaseUser.email || '',
              role: guessedRole,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            await set(userRef, userData);
          } else {
            userData = userSnapshot.val();
          }
          
          // Update stored tokens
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
            createdAt: userData.createdAt || new Date().toISOString()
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

  // Auth state listener for UI components
  onAuthStateChanged: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        clearTokens();
        callback(null);
        return;
      }

      try {
        const userRef = ref(rtdb, `users/${firebaseUser.uid}`);
        const userSnapshot = await get(userRef);
        
        let userData: any;
        if (!userSnapshot.exists()) {
          // Auto-create profile for users who exist in Auth but not in RTDB
          const emailName = (firebaseUser.email || 'user').split('@')[0];
          let guessedRole: 'admin' | 'owner' | 'renter' = 'renter';
          if (emailName.includes('admin')) guessedRole = 'admin';
          else if (emailName.includes('owner')) guessedRole = 'owner';
          userData = {
            id: firebaseUser.uid,
            uid: firebaseUser.uid,
            name: emailName,
            email: firebaseUser.email || '',
            role: guessedRole,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          await set(userRef, userData);
        } else {
          userData = userSnapshot.val();
        }
        
        callback({
          id: firebaseUser.uid,
          name: userData.name,
          email: userData.email,
          role: userData.role,
          createdAt: userData.createdAt || new Date().toISOString()
        });
      } catch (error) {
        console.error('Error in auth state listener:', error);
        clearTokens();
        callback(null);
      }
    });
  }
};
