"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppDispatch, RootState } from "@/store/store";
import { signupUser, clearError } from "@/store/authSlice";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import Link from "next/link";
import { Eye, EyeOff, UserPlus, Shield } from "lucide-react";
import { UserRole } from "@/types";

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
  role: z.enum(['renter', 'owner', 'admin']),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignupFormValues = z.infer<typeof signupSchema>;

const roleDescriptions = {
  admin: {
    title: "Administrator",
    description: "Full platform control and user management",
    icon: Shield,
    color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  },
  owner: {
    title: "Forum Owner",
    description: "Create and manage your own forums",
    icon: UserPlus,
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  },
  renter: {
    title: "Renter",
    description: "Participate in forums and rent boats",
    icon: UserPlus,
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  },
};

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "renter",
    },
  });

  const onSubmit = async (data: SignupFormValues) => {
    try {
      const result = await dispatch(signupUser({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
      })).unwrap();
      
      toast.success(result.message || 'Account created successfully! Please login.');
      router.push('/login');
    } catch (error: any) {
      // Show user-friendly error toast
      toast.error(error || 'Failed to create account. Please try again.');
    }
  };

  const handleFieldChange = () => {
    if (error) {
      dispatch(clearError());
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ background: 'linear-gradient(180deg, rgb(235 235 235 / 80%) 0%, rgb(253 253 253) 40%, rgb(255 255 255) 78%, rgba(231, 236, 248, 0) 100%)' }}>
      <div className="lg:w-1/2 relative overflow-hidden">
        <img
          src="/assets/bbrboat.jpg"
          alt="BBR Boat"
          className="absolute inset-0 w-full h-full object-cover"
        />

      </div>

      <div className="lg:w-1/2 flex items-center justify-center bg-background p-8">
        <Card className="w-full max-w-lg" style={{ borderRadius: '5px', backgroundColor: '#f5f4f4' }}>
          <h1 className="text-2xl font-bold text-center" style={{ color: '#40475c' }}>BBR - Boat Forums</h1>

          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create Account</CardTitle>
            <CardDescription>
              Join our forum community today
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              {/* @ts-expect-error No SSR/Client hydration mismatch */}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" suppressHydrationWarning>
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your full name"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handleFieldChange();
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Enter your email"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handleFieldChange();
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              handleFieldChange();
                            }}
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
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm your password"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              handleFieldChange();
                            }}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Type</FormLabel>
                      <div className="grid grid-cols-3 gap-2">
                        {Object.entries(roleDescriptions).map(([role, config]) => (
                          <div key={role} className="relative">
                            <input
                              type="radio"
                              id={role}
                              value={role}
                              {...field}
                              className="peer sr-only"
                            />
                            <label
                              htmlFor={role}
                              className={`
                                flex flex-col items-center justify-center p-4 rounded-lg border-2 cursor-pointer
                                transition-all duration-200 peer-checked:ring-2 peer-checked:ring-primary
                                ${config.color}
                                ${field.value === role ? 'border-primary bg-primary text-primary-foreground' : 'border-muted bg-background hover:bg-accent hover:text-accent-foreground'}
                              `}
                            >
                              <config.icon className="w-6 h-6 mb-2" />
                              <span className="font-medium">{config.title}</span>
                              <span className="text-xs text-center mt-1">{config.description}</span>
                            </label>
                          </div>
                        ))}
                      </div>
                    </FormItem>
                  )}
                />

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  className="w-full font-medium"
                  style={{
                    backgroundColor: '#1a1a1a',
                    borderColor: '#1a1a1a',
                    color: '#ffffff',
                    borderRadius: '8px !important',
                    fontWeight: '400 !important',
                    fontFamily: '"Fjalla One", sans-serif !important',
                    fontSize: '16px !important',
                    lineHeight: '1.5 !important',
                    padding: '12px 20px !important'
                  }}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <LoadingSpinner size="sm" text="Creating account..." />
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Already have an account? </span>
              <Link href="/login" className="text-primary hover:underline">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
