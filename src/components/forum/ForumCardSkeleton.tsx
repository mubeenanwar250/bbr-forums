import { Skeleton } from "@/components/ui/skeleton";

export function ForumCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden border border-border/50 bg-card dark:bg-[#1e1e1e] shadow-lg rounded-xl h-full">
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
        <div className="flex items-center gap-2 pt-2">
          <Skeleton className="h-3 w-3 rounded-full" />
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-12 rounded-full" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      
      {/* Footer skeleton */}
      <div className="mt-auto pt-4 pb-4 px-4 sm:px-6 border-t border-border/40">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center justify-between md:justify-start gap-4">
            <Skeleton className="h-8 w-14 sm:w-16 rounded-md" />
            <div className="flex items-center gap-3">
               <Skeleton className="h-6 w-10 sm:w-12 rounded-md" />
               <Skeleton className="h-6 w-10 sm:w-12 rounded-md" />
            </div>
          </div>
          <Skeleton className="h-9 w-full md:w-24 rounded" />
        </div>
      </div>
    </div>
  );
}
