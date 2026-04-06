"use client";

import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function AuthGuard({ children, fallback = <LoadingSpinner size="lg" text="Loading..." /> }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);

  // Show loading while auth is being initialized
  if (isLoading) {
    return fallback;
  }

  // Show children once auth is loaded (either authenticated or not)
  return <>{children}</>;
}
