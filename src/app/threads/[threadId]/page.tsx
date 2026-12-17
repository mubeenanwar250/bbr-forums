"use client";

import { use, useMemo, useState } from "react";
import MainLayout from "@/components/layout/MainLayout";
import { useGetThreadByIdQuery } from "@/features/threadsApi";
import { useRTDBRealtime } from "@/hooks/useRTDBRealtime";
import { rtdb } from "@/config/firebase";
import { ref, push, set, remove, serverTimestamp as rtdbTimestamp } from "firebase/database";
import { ReplyCard } from "@/components/forum/ReplyCard";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { deleteDoc, doc } from "firebase/firestore";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { Reply } from "@/types";

export default function ThreadPage({ params }: { params: Promise<{ threadId: string }> }) {
  const { threadId } = use(params);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const { data: thread, isLoading: isLoadingThread } = useGetThreadByIdQuery(threadId);

  const { data: replies, loading: isLoadingReplies } = useRTDBRealtime<Reply>(
    `threads/${threadId}/replies`
  );

  const handleAddReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please login to reply");
      return;
    }
    if (!replyContent.trim()) {
      toast.error("Reply cannot be empty");
      return;
    }

    const contentToSubmit = replyContent.trim();
    // Clear immediately for better UX
    setReplyContent("");
    setFormKey(prev => prev + 1);
    setIsSubmitting(true);
    if (e.currentTarget) (e.currentTarget as any).reset();

    try {
      const repliesRef = ref(rtdb, `threads/${threadId}/replies`);
      const newReplyRef = push(repliesRef);
      
      await set(newReplyRef, {
        threadId,
        content: contentToSubmit,
        userId: user!.id,
        authorId: user!.id,
        authorName: user!.name,
        authorRole: user!.role,
        createdAt: rtdbTimestamp(),
      });
      toast.success("Reply added successfully");
    } catch (error: any) {
      console.error("Error adding reply:", error);
      toast.error("Failed to add reply");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteReply = async (replyId: string, replyUserId: string) => {
    if (!isAuthenticated) {
      toast.error("Please login to delete replies");
      return;
    }

    const isAuthor = user?.id === replyUserId;
    const isAdmin = user?.role === "admin";

    if (!isAdmin && !isAuthor) {
      toast.error("Only admins or the author can delete replies");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this reply?")) {
      return;
    }

    try {
      const replyRef = ref(rtdb, `threads/${threadId}/replies/${replyId}`);
      await remove(replyRef);
      toast.success("Reply deleted successfully");
    } catch (error: any) {
      console.error("Delete reply error:", error);
      toast.error(error.message || "Failed to delete reply");
    }
  };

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
          <h3 className="text-xl font-semibold">Replies ({Array.isArray(replies) ? (replies as Reply[]).length : 0})</h3>

          <div className="space-y-4">
            {isLoadingReplies ? (
              <p>Loading replies...</p>
            ) : Array.isArray(replies) && replies.length > 0 ? (
              (replies as Reply[]).map((reply: Reply) => (
                <ReplyCard 
                  key={reply.id} 
                  reply={reply} 
                  onDelete={() => handleDeleteReply(reply.id, reply.userId)}
                  canDelete={isAuthenticated && (user?.role === 'admin' || user?.id === reply.userId)}
                />
              ))
            ) : (
              <p className="text-muted-foreground italic">No replies yet.</p>
            )}
          </div>

          {isAuthenticated && (
            <div className="pt-8">
              <h4 className="text-lg font-medium mb-4">Add a Reply</h4>
              <form onSubmit={handleAddReply} className="space-y-4">
                <Textarea
                  key={formKey}
                  placeholder="Type your reply here..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows={4}
                />
                <Button type="submit" disabled={isSubmitting || !replyContent.trim()} style={{}} style={{ backgroundColor: "#ddb467" }}>
                  {isSubmitting ? "Posting..." : "Post Reply"}
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
