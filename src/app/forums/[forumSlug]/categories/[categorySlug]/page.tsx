"use client";

import { use } from "react";
import MainLayout from "@/components/layout/MainLayout";
import { useGetThreadsByCategoryQuery } from "@/features/threadsApi";
import { ThreadCard } from "@/components/forum/ThreadCard";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";

export default function CategoryPage({ params }: { params: Promise<{ forumSlug: string, categorySlug: string }> }) {
  const { forumSlug, categorySlug } = use(params);
  const { data: threads, isLoading } = useGetThreadsByCategoryQuery(categorySlug);

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight capitalize">{categorySlug} Threads</h1>
            <p className="text-muted-foreground mt-2">
              Discussions in {categorySlug}
            </p>
          </div>
          <Link href="/threads/create" className={buttonVariants({ variant: "default" })}>
            Create Thread
          </Link>
        </div>

        <div className="space-y-4">
          {isLoading ? (
             <p>Loading threads...</p>
          ) : threads?.length ? (
            threads.map((thread) => (
              <ThreadCard key={thread.id} thread={thread} />
            ))
          ) : (
            <p className="text-muted-foreground py-8">No threads found in this category. Be the first to start a conversation!</p>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
