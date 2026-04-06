"use client";

import { use } from "react";
import MainLayout from "@/components/layout/MainLayout";
import { useGetThreadByIdQuery } from "@/features/threadsApi";
import { useGetRepliesByThreadQuery } from "@/features/repliesApi";
import { ReplyCard } from "@/components/forum/ReplyCard";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function ThreadPage({ params }: { params: Promise<{ threadId: string }> }) {
  const { threadId } = use(params);
  const { data: thread, isLoading: isLoadingThread } = useGetThreadByIdQuery(threadId);
  const { data: replies, isLoading: isLoadingReplies } = useGetRepliesByThreadQuery(threadId);

  if (isLoadingThread) return <MainLayout><p>Loading thread...</p></MainLayout>;
  if (!thread) return <MainLayout><p>Thread not found.</p></MainLayout>;

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Thread Original Post */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-4">{thread.title}</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
            <UserAvatar user={{ name: thread.authorId }} />
            <span className="font-semibold text-foreground">{thread.authorId}</span>
            <span>•</span>
            <span>{thread.createdAt ? formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true }) : 'recently'}</span>
          </div>
          <Card>
            <CardContent className="pt-6 whitespace-pre-wrap">
              {thread.content}
            </CardContent>
          </Card>
        </div>

        <Separator />

        {/* Replies Section */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold">Replies ({replies?.length || 0})</h3>
          
          <div className="space-y-4">
            {isLoadingReplies ? (
              <p>Loading replies...</p>
            ) : replies?.length ? (
              replies.map((reply) => (
                <ReplyCard key={reply.id} reply={reply} />
              ))
            ) : (
              <p className="text-muted-foreground italic">No replies yet.</p>
            )}
          </div>

          <div className="pt-4">
             <Button>Add a Reply</Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
