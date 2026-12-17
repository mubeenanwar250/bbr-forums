import Link from "next/link";
import { Folder } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function CategoryCard({ category, forumSlug }: { category: any; forumSlug: string }) {
  return (
    <Card className="hover:border-primary/50 transition-colors">
      <CardHeader>
        <CardTitle>
          <Link href={`/forums/${forumSlug}/categories/${category.slug || category.id}`} className="hover:underline flex items-center gap-2">
            <Folder className="h-5 w-5 text-muted-foreground" />
            {category.name}
          </Link>
        </CardTitle>
        <CardDescription>{category.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <span>{category.threadCount || 0} Threads</span>
        </div>
      </CardContent>
    </Card>
  );
}
