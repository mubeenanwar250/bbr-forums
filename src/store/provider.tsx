"use client";

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Provider } from 'react-redux';
import { store } from './store';
import { checkAuthStatus, setUser, clearUser } from './authSlice';
import { authService } from '@/services/authService';
import { ThemeProvider as NextThemesProvider } from "next-themes";

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <Provider store={store}>
      <NextThemesProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem
        disableTransitionOnChange
      >
        <AuthInitializer>
          {children}
        </AuthInitializer>
      </NextThemesProvider>
    </Provider>
  );
}

function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // First check stored user data for immediate UI
        const storedUserData = authService.getStoredUser();
        if (storedUserData) {
          // Set user immediately for better UX
          dispatch(setUser({
            id: storedUserData.userId,
            name: storedUserData.name,
            email: storedUserData.email,
            role: storedUserData.role,
            createdAt: new Date().toISOString(),
          } as any));
        }

        // Then verify with Firebase
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
          dispatch(setUser(currentUser));
        } else {
          // No Firebase user, clear stored data (which resets isLoading to false)
          dispatch(clearUser());
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        // Clear stored data if verification fails (which resets isLoading to false)
        dispatch(clearUser());
      }
    };

    initializeAuth();

    // Set up Firebase auth state listener for real-time updates
    const unsubscribe = authService.onAuthStateChanged?.(async (user) => {
      if (user) {
        // User is authenticated, get fresh token
        try {
          const tokens = authService.getStoredUser();
          if (tokens) {
            // User is authenticated
            dispatch(setUser(user));
          }
        } catch (error) {
          console.error('Error in auth state change:', error);
          dispatch(clearUser());
        }
      } else {
        // User is not authenticated
        dispatch(clearUser());
      }
    });

    return () => {
      unsubscribe?.();
    };
  }, [dispatch]);

  return <>{children}</>;
}
