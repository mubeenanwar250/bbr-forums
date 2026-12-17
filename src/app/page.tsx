"use client";

import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import MainLayout from "@/components/layout/MainLayout";
import { useGetForumsQuery } from "@/features/forumsApi";
import { ForumCard } from "@/components/forum/ForumCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Users, Shield, Fish } from "lucide-react";

export default function Home() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const { data: forums, isLoading, error } = useGetForumsQuery(
    isAuthenticated && user ? { userId: user.id, userRole: user.role } : undefined
  );

  if (!isAuthenticated) {
    return (
      <MainLayout>
        <div className="space-y-6 lg:space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-6">
            <h1 className="text-4xl font-bold tracking-tight">Welcome to BBR Forums</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Connect with fellow boat enthusiasts, share experiences, and discover the best fishing spots.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/login">
                <Button size="lg" style={{backgroundColor:"#ddb467"}}>Login</Button>
              </Link>
              <Link href="/signup">
                <Button variant="outline" size="lg">Sign Up</Button>
              </Link>
            </div>
          </div>

          {/* Features */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Discussions
                </CardTitle>
                <CardDescription>
                  Join conversations about boats, fishing, and marine equipment
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Community
                </CardTitle>
                <CardDescription>
                  Connect with boat owners, renters, and fishing enthusiasts
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="container mx-auto py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Error Loading Forums</h1>
            <p className="text-muted-foreground">Please try again later.</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">BBR Fishing Forum</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
            {isAuthenticated 
              ? user?.role === 'admin' 
                ? 'Browse all fishing and boat discussions.'
                : 'Join the conversation about fishing and boats.'
              : 'Browse fishing and boat discussions from our community.'
            }
          </p>
          {!isAuthenticated && (
            <div className="mt-6 space-x-4 flex justify-center">
              <Link href="/signup">
                <Button size="lg">Join Community</Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg">Login</Button>
              </Link>
            </div>
          )}
        </div>

        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {isLoading ? (
             <>
               <Skeleton className="h-[280px] w-full rounded-xl" />
               <Skeleton className="h-[280px] w-full rounded-xl hidden sm:block" />
               <Skeleton className="h-[280px] w-full rounded-xl hidden lg:block" />
               <Skeleton className="h-[280px] w-full rounded-xl hidden xl:block" />
             </>
          ) : (
            forums?.map((forum) => (
              <ForumCard key={forum.id} forum={forum} />
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
}
