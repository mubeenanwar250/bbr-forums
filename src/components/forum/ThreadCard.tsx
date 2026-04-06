import Link from "next/link";
import { Clock, Eye, MessageCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ThreadCard({ thread }: { thread: any }) {
  return (
    <Card className="hover:border-primary/50 transition-colors">
      <CardHeader>
        <div className="flex justify-between items-start gap-4">
          <CardTitle className="text-lg">
            <Link href={`/threads/${thread.id}`} className="hover:underline line-clamp-2">
              {thread.title}
            </Link>
          </CardTitle>
          <div className="flex gap-2 shrink-0">
             {thread.tags?.map((tag: string) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            just now
          </span>
          <span className="flex items-center gap-1">
             <MessageCircle className="w-4 h-4" />
             {thread.replies || 0}
          </span>
           <span className="flex items-center gap-1">
             <Eye className="w-4 h-4" />
             {thread.views || 0}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
