"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useRTDBRealtime } from "@/hooks/useRTDBRealtime";
import { Forum } from "@/types";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export function ForumSidebar() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const pathname = usePathname();
  const { data: forums, loading: isLoading } = useRTDBRealtime<Forum>('forums');

  // Client-side filtering if you still want role-based sidebar visibility, 
  // though RTDB fetch gets them all. For now, we just display all forums.

  const getLinkClasses = (href: string) => {
    const isActive = pathname === href;
    const baseClasses = "group flex w-full items-center rounded-lg px-4 py-3 transition-all";
    const activeClasses = "border border-primary/20 bg-primary/10 text-foreground dark:text-white font-bold shadow-sm";
    const inactiveClasses = "border border-transparent text-muted-foreground font-semibold hover:bg-muted dark:hover:bg-[#222] hover:text-foreground dark:hover:text-white";
    
    return `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`;
  };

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
          className={getLinkClasses("/forums")}
        >
          All Forums
        </Link>
        
        {isLoading ? (
          <div className="flex justify-center py-2">
            <LoadingSpinner size="sm" />
          </div>
        ) : (
          (forums as Forum[])?.map((forum) => (
            <Link 
              key={forum.id}
              href={`/forums/${forum.slug}`}
              className={getLinkClasses(`/forums/${forum.slug}`)}
            >
              {forum.title}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
