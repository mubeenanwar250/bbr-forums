"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppDispatch, RootState } from "@/store/store";
import { loginUser, clearError } from "@/store/authSlice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import Link from "next/link";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { Input } from "@/components/ui/input";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const result = await dispatch(loginUser(data)).unwrap();
      
      // Show success toast
      toast.success(`Welcome back, ${result.name}!`);
      
      // Redirect based on user role
      switch (result.role) {
        case 'admin':
          router.push('/admin');
          break;
        case 'owner':
          router.push('/owner');
          break;
        case 'renter':
          router.push('/renter');
          break;
        default:
          router.push('/forums');
      }
    } catch (error: any) {
      // Show user-friendly error toast
      toast.error(error || 'Invalid email or password. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ background: 'linear-gradient(180deg, rgb(235 235 235 / 80%) 0%, rgb(253 253 253) 40%, rgb(255 255 255) 78%, rgba(231, 236, 248, 0) 100%)' }}>
      {/* Left side - Full Screen Image Cover */}
      <div className="lg:w-1/2 relative overflow-hidden">
        <img
          src="/assets/bbrboat.jpg"
          alt="BBR Boat"
          className="absolute inset-0 w-full h-full object-cover"
        />

      </div>

      {/* Right side - Login Form */}
      <div className="lg:w-1/2 flex items-center justify-center bg-background p-8" >
        <Card className="w-full max-w-md" style={{ borderRadius: '5px', backgroundColor: '#f5f4f4' }}>
          <h1 className="text-2xl font-bold text-center" style={{ color: '#40475c' }}>BBR - Boat Forums</h1>

          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Sign In</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* @ts-expect-error No SSR/Client hydration mismatch */}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" suppressHydrationWarning>
              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="font-medium" style={{ color: '#000000' }}>Email</label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    {...form.register("email")}
                  />
                </div>
                <div>
                  <label htmlFor="password" className="font-medium" style={{ color: '#000000' }}>Password</label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      {...form.register("password")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <Button type="submit" className="w-full font-medium" style={{
                  backgroundColor: '#1a1a1a',
                  borderColor: '#1a1a1a',
                  color: '#ffffff',
                  borderRadius: '8px !important',
                  fontWeight: '400 !important',
                  fontFamily: '"Fjalla One", sans-serif !important',
                  fontSize: '16px !important',
                  lineHeight: '1.5 !important',
                  padding: '12px 20px !important'
                }} disabled={isLoading}>
                  {isLoading ? (
                    <LoadingSpinner size="sm" text="Signing in..." />
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </div>
            </form>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Don't have an account? </span>
              <Link href="/signup" className="text-primary hover:underline">
                Sign up
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
