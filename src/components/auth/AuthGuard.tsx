"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAuth?: boolean;
  allowedRoles?: string[];
}

export function AuthGuard({ 
  children, 
  fallback = <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" text="Authenticating..." /></div>,
  requireAuth = true,
  allowedRoles
}: AuthGuardProps) {
  const { user, isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && requireAuth) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        // Redirect to a default safe page if role not allowed
        router.push('/forums');
      }
    }
  }, [isLoading, isAuthenticated, requireAuth, allowedRoles, user, router]);

  // Show loading while auth is being initialized
  if (isLoading) {
    return fallback;
  }

  // If we require auth and aren't authenticated, don't show children while redirecting
  if (requireAuth && !isAuthenticated) {
    return fallback;
  }

  // Show children once auth is loaded (either authenticated or not required)
  return <>{children}</>;
}
