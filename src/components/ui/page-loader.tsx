import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
  className?: string;
  text?: string;
}

export function PageLoader({ className, text = "Loading..." }: PageLoaderProps) {
  return (
    <div className={cn("fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm", className)}>
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-lg text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}

export function InlineLoader({ className, text }: PageLoaderProps) {
  return (
    <div className={cn("flex items-center justify-center gap-2 py-8", className)}>
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      {text && <span className="text-sm text-muted-foreground">{text}</span>}
    </div>
  );
}
