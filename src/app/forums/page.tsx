"use client";

import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import MainLayout from "@/components/layout/MainLayout";
import { useGetForumsQuery } from "@/features/forumsApi";
import { ForumCard } from "@/components/forum/ForumCard";
import { ForumCardSkeleton } from "@/components/forum/ForumCardSkeleton";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function ForumsPage() {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  
  const { data: forums, isLoading, error } = useGetForumsQuery({
    userId: user?.id,
    userRole: user?.role
  });

  if (isLoading) {
    return (
      <MainLayout>
        <div className="container mx-auto py-8">
          <div className="text-center mb-8">
            <Skeleton className="h-8 w-64 mx-auto mb-4" />
            <Skeleton className="h-4 w-96 mx-auto" />
          </div>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <ForumCardSkeleton key={index} />
            ))}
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
          <h1 className="text-4xl font-bold mb-4">Fishing & Boat Forums</h1>
          <p className="text-muted-foreground mt-2">
            {isAuthenticated 
              ? user?.role === 'admin' 
                ? 'Manage all fishing and boat discussions.'
                : 'Join the conversation about fishing and boats.'
              : 'Browse fishing and boat discussions from our community.'
            }
          </p>
          {!isAuthenticated && (
            <div className="mt-6 space-x-4">
              <Link href="/signup">
                <Button size="lg">Join Community</Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg">Login</Button>
              </Link>
            </div>
          )}
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            // Show skeleton cards while loading
            Array.from({ length: 6 }).map((_, index) => (
              <ForumCardSkeleton key={index} />
            ))
          ) : error ? (
            <div className="col-span-full flex flex-col items-center justify-center py-12">
              <p className="text-destructive mb-2">Error loading forums</p>
              <p className="text-sm text-muted-foreground">Please try again later</p>
            </div>
          ) : forums?.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-12">
              <h3 className="text-lg font-semibold mb-2">No forums yet</h3>
              <p className="text-muted-foreground mb-4">
                {isAuthenticated ? "Create the first fishing forum!" : "Be the first to start a discussion!"}
              </p>
              {isAuthenticated && (
                <Link href="/admin">
                  <Button style={{backgroundColor:"#ddb467"}}>Create Forum</Button>
                </Link>
              )}
              {!isAuthenticated && (
                <Link href="/signup">
                  <Button style={{backgroundColor:"#ddb467"}}>Sign Up to Start</Button>
                </Link>
              )}
            </div>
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
