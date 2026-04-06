import { Skeleton } from "@/components/ui/skeleton";

export function ForumCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden border border-border/50 bg-card dark:bg-[#1e1e1e] shadow-lg rounded-xl">
      {/* Banner skeleton */}
      <Skeleton className="h-24 sm:h-32 w-full" />
      
      {/* Header skeleton */}
      <div className="p-4 sm:p-6 pb-2 pt-3 sm:pt-4 space-y-3">
        <div className="flex justify-between items-start">
          <Skeleton className="h-5 sm:h-6 w-3/4" />
          <Skeleton className="h-4 sm:h-5 w-12 sm:w-16 rounded-full flex-shrink-0 ml-2" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-3 w-3" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      
      {/* Footer skeleton */}
      <div className="mt-auto pt-3 sm:pt-4 pb-3 sm:pb-4 px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border/40 pt-3 sm:pt-4">
          <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-4">
            <Skeleton className="h-8 w-12 sm:w-16" />
            <Skeleton className="h-4 w-8 sm:w-12" />
            <Skeleton className="h-4 w-8 sm:w-12" />
          </div>
          <Skeleton className="h-8 w-20 sm:w-24 rounded" />
        </div>
      </div>
    </div>
  );
}
