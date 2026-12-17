"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function AuthDebugger() {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [localStorageData, setLocalStorageData] = useState<any>({});

  useEffect(() => {
    const data = {
      token: localStorage.getItem('token'),
      userId: localStorage.getItem('userId'),
      role: localStorage.getItem('role'),
      name: localStorage.getItem('name'),
      email: localStorage.getItem('email'),
    };
    setLocalStorageData(data);
  }, [user]);

  const clearAuth = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    localStorage.removeItem('email');
    window.location.reload();
  };

  if (process.env.NODE_ENV === 'production') {
    return null; // Don't show in production
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className="w-80 bg-black/90 text-white border-white/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Auth Debugger</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          <div>
            <strong>Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}
          </div>
          <div>
            <strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'None'}
          </div>
          <div>
            <strong>LocalStorage:</strong>
            <pre className="mt-1 text-green-400">
              {JSON.stringify(localStorageData, null, 2)}
            </pre>
          </div>
          <Button onClick={clearAuth} variant="destructive" size="sm" className="mt-2">
            Clear Auth
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
