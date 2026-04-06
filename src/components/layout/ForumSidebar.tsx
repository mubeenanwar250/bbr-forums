"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useGetForumsQuery } from "@/features/forumsApi";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export function ForumSidebar() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const { data: forums, isLoading } = useGetForumsQuery(
    isAuthenticated && user ? { userId: user.id, userRole: user.role } : undefined
  );

  if (!isAuthenticated) {
    return null; // Don't show sidebar for non-authenticated users
  }

  return (
    <div className="h-full py-6 px-4 lg:py-8">
      <h4 className="mb-4 rounded-md px-2 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary">
        Explore Forums
      </h4>
      <div className="grid grid-flow-row auto-rows-max text-sm gap-3">
        <Link 
          href="/forums" 
          className="group flex w-full items-center rounded-lg border border-primary/20 bg-primary/10 px-4 py-3 text-foreground dark:text-white font-bold hover:bg-primary/20 hover:text-primary transition-all shadow-sm"
        >
          All Forums
        </Link>
        
        {isLoading ? (
          <div className="flex justify-center py-2">
            <LoadingSpinner size="sm" />
          </div>
        ) : (
          forums?.map((forum) => (
            <Link 
              key={forum.id}
              href={`/forums/${forum.slug}`}
              className="group flex w-full items-center rounded-lg border border-transparent px-4 py-3 text-muted-foreground font-semibold hover:bg-muted dark:hover:bg-[#222] hover:text-foreground dark:hover:text-white transition-all"
            >
              {forum.title}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
