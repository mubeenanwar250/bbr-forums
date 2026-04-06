import { formatDistanceToNow } from "date-fns";
import { UserAvatar } from "../layout/UserAvatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ThumbsUp } from "lucide-react";
import { Button } from "../ui/button";

export function ReplyCard({ reply }: { reply: any }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-4 py-4">
        <UserAvatar user={{ name: reply.authorId }} />
        <div className="flex flex-col">
          <span className="font-semibold text-sm">{reply.authorId}</span>
          <span className="text-xs text-muted-foreground">
             {reply.createdAt 
               ? formatDistanceToNow(
                   reply.createdAt.toDate ? reply.createdAt.toDate() : new Date(reply.createdAt), 
                   { addSuffix: true }
                 ) 
               : 'recently'}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm whitespace-pre-wrap">{reply.content}</p>
        <div className="flex items-center gap-4 mt-4">
          <Button variant="ghost" size="sm" className="h-8 gap-1">
            <ThumbsUp className="w-4 h-4" />
            <span>{reply.likes || 0}</span>
          </Button>
          <Button variant="ghost" size="sm" className="h-8">
            Reply
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
