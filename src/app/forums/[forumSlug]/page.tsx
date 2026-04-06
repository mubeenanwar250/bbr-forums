"use client";

import { use, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/layout/MainLayout";
import { useGetForumByIdQuery, useLikeForumMutation } from "@/features/forumsApi";
import { useFirestoreRealtime } from "@/hooks/useFirestoreRealtime";
import { collection, addDoc, serverTimestamp, orderBy, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/config/firebase";
import { ForumCard } from "@/components/forum/ForumCard";
import { ForumCardSkeleton } from "@/components/forum/ForumCardSkeleton";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Heart, MessageCircle, User, Trash2 } from "lucide-react";
import Link from "next/link";
import { Forum, Comment, Reply } from "@/types";
import { RootState } from "@/store/store";
import { Skeleton } from "@/components/ui/skeleton";

export default function SingleForumPage({ params }: { params: Promise<{ forumSlug: string }> }) {
  const { forumSlug } = use(params);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [comment, setComment] = useState("");
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const router = useRouter();

  const { data: forum, isLoading: isLoadingForum, error: forumError } = useGetForumByIdQuery(forumSlug);

  // Real-time comments using the requested structure: posts/{postId}/comments
  const commentConstraints = useMemo(() => [orderBy("createdAt", "asc")], []);
  const { data: comments, loading: isLoadingComments } = useFirestoreRealtime<Comment>(
    forum ? `posts/${forum.id}/comments` : '',
    commentConstraints
  );

  // Create a map of replies for each comment (using Firestore subcollections)
  // For now, we'll just handle comments as requested.
  const repliesMap = new Map<string, Reply[]>();

  const [likeForum, { isLoading: isLiking }] = useLikeForumMutation();

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to like forums');
      return;
    }

    if (!forum) {
      toast.error('Forum not found');
      return;
    }

    try {
      await likeForum({ forumId: forum.id }).unwrap();
      toast.success(forum.isLiked ? 'Forum unliked' : 'Forum liked');
    } catch (error: any) {
      toast.error(error.message || 'Failed to like forum');
    }
  };

  const handleDeleteComment = async (commentId: string, commentUserId: string) => {
    console.log('Delete button clicked:', { commentId, commentUserId });

    if (!isAuthenticated) {
      toast.error('Please login to delete comments');
      return;
    }

    // Only admins can delete comments
    if (user?.role !== 'admin') {
      toast.error('Only admins can delete comments');
      return;
    }

    // Debug logging to check permission logic
    console.log('Delete Comment Debug:', {
      commentId,
      currentUserId: user?.id,
      currentUserRole: user?.role,
      commentUserId,
      canDelete: user?.role === 'admin'
    });

    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      if (!forum) return;
      await deleteDoc(doc(db, `posts/${forum.id}/comments`, commentId));
      toast.success('Comment deleted successfully');
    } catch (error: any) {
      console.error('Delete comment error:', error);
      toast.error(error.message || 'Failed to delete comment');
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login to comment');
      return;
    }

    if (!comment.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    try {
      if (!forum) return;

      const commentData = {
        forumId: forum.id,
        content: comment.trim(),
        userId: user!.id,
        authorName: user!.name,
        authorRole: user!.role,
        createdAt: serverTimestamp(), // Use Firestore server timestamp
        likesCount: 0,
        repliesCount: 0,
      };

      await addDoc(collection(db, `posts/${forum.id}/comments`), commentData);

      setComment('');
      toast.success('Comment added successfully');
    } catch (error: any) {
      console.error('Error adding comment:', error);
      toast.error(error.message || 'Failed to add comment');
    }
  };

  const handleReply = async (commentId: string, content: string) => {
    if (!isAuthenticated) {
      toast.error('Please login to reply');
      return;
    }

    if (!content.trim()) {
      toast.error('Reply cannot be empty');
      return;
    }

    try {
      if (!forum) return;

      const replyData = {
        commentId: commentId,
        forumId: forum.id,
        userId: user!.id,
        authorName: user!.name,
        authorRole: user!.role,
        content: content.trim(),
        createdAt: serverTimestamp(),
        likesCount: 0,
      };

      // Ensure consistent structure posts/{forumId}/comments/{commentId}/replies
      await addDoc(collection(db, `posts/${forum.id}/comments/${commentId}/replies`), replyData);

      toast.success('Reply added successfully');
    } catch (error: any) {
      console.error('Error adding reply:', error);
      toast.error(error.message || 'Failed to add reply');
    }
  };

  const toggleReplies = (commentId: string) => {
    const newExpanded = new Set(expandedReplies);
    if (newExpanded.has(commentId)) {
      newExpanded.delete(commentId);
    } else {
      newExpanded.add(commentId);
    }
    setExpandedReplies(newExpanded);
  };

  if (isLoadingForum) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
          <Skeleton className="h-32 w-full" />
        </div>
      </MainLayout>
    );
  }

  if (forumError || !forum) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-destructive mb-2">Forum not found</p>
          <p className="text-sm text-muted-foreground">The forum you're looking for doesn't exist.</p>
          <Link href="/forums" className="mt-4">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Forums
            </Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Back Button */}
        <Link href="/forums">
          <Button variant="outline" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Forums
          </Button>
        </Link>

        {/* Forum Header */}
        <Card>
          <CardHeader className="px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
              <div className="flex-1">
                <CardTitle className="text-2xl sm:text-3xl font-bold line-clamp-2">{forum.title || forum.name}</CardTitle>
                <p className="text-muted-foreground mt-2 text-sm sm:text-base">{forum.description}</p>
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 flex-shrink-0" />
                    <span>Posted by {forum.authorName}</span>
                    {forum.authorRole && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary">
                        {forum.authorRole}
                      </span>
                    )}
                  </div>
                  <span>•</span>
                  <span>{new Date(forum.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Like Button */}
              <Button
                variant={forum.isLiked ? "default" : "outline"}
                onClick={handleLike}
                disabled={!isAuthenticated || isLiking}
                className="flex items-center gap-2 w-full sm:w-auto"
              >
                <Heart className={`h-4 w-4 ${forum.isLiked ? 'fill-current' : ''} ${isLiking ? 'animate-pulse' : ''}`} />
                {forum.likesCount || 0}
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Add Comment Section */}
        {isAuthenticated && (
          <Card>
            <CardHeader className="px-4 sm:px-6">
              <CardTitle className="text-lg">Add Comment</CardTitle>
            </CardHeader>
            <CardContent className="px-4 sm:px-6">
              <form onSubmit={handleComment} className="space-y-4">
                <Textarea
                  placeholder="Share your thoughts..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
                <Button type="submit" disabled={!comment.trim()} className="w-full sm:w-auto" style={{ backgroundColor: "#ddb467" }}>
                  Post Comment
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Comments Section */}
        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <MessageCircle className="h-5 w-5" />
              Comments ({comments?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            {isLoadingComments ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-20 w-full" />
                ))}
              </div>
            ) : comments && comments.length > 0 ? (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    forum={forum}
                    user={user}
                    isAuthenticated={isAuthenticated}
                    handleDeleteComment={handleDeleteComment}
                    handleReply={handleReply}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>No comments yet. Be the first to share your thoughts!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

function CommentItem({
  comment,
  forum,
  user,
  isAuthenticated,
  handleDeleteComment,
  handleReply
}: {
  comment: Comment,
  forum: Forum,
  user: any,
  isAuthenticated: boolean,
  handleDeleteComment: (id: string, userId: string) => void,
  handleReply: (id: string, content: string) => void
}) {
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [showReplies, setShowReplies] = useState(false);

  // Real-time replies for this specific comment
  const replyConstraints = useMemo(() => [orderBy("createdAt", "asc")], []);
  const { data: replies } = useFirestoreRealtime<Reply>(
    `posts/${forum.id}/comments/${comment.id}/replies`,
    replyConstraints
  );

  const formattedDate = comment.createdAt
    ? (typeof comment.createdAt === 'string'
      ? new Date(comment.createdAt).toLocaleDateString()
      : (comment.createdAt as any).toDate?.().toLocaleDateString() || 'Just now')
    : 'Just now';

  return (
    <div className="border-b pb-4 last:border-b-0 pt-4">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
          <User className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 mb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm">{comment.authorName}</span>
              {comment.authorRole && (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-primary">
                  {comment.authorRole}
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {formattedDate}
            </span>
          </div>
          <p className="text-sm text-muted-foreground break-words">{comment.content}</p>

          {/* Action Buttons */}
          <div className="flex items-center gap-4 mt-2">
            {isAuthenticated && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsReplying(!isReplying)}
                className="text-xs h-8 px-2"
              >
                {isReplying ? 'Cancel' : 'Reply'}
              </Button>
            )}

            {/* Delete button - admin only */}
            {isAuthenticated && user?.role === 'admin' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteComment(comment.id, comment.userId)}
                className="text-xs text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-2"
                title="Delete comment (Admin)"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}

            {replies && replies.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowReplies(!showReplies)}
                className="text-xs h-8 px-2"
              >
                {showReplies ? 'Hide' : `Show ${replies.length} ${replies.length === 1 ? 'Reply' : 'Replies'}`}
              </Button>
            )}
          </div>

          {/* Reply Form */}
          {isReplying && (
            <div className="mt-3 p-3 bg-muted/50 rounded-lg">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleReply(comment.id, replyContent);
                  setReplyContent("");
                  setIsReplying(false);
                  setShowReplies(true);
                }}
                className="space-y-3"
              >
                <Textarea
                  placeholder="Write a reply..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows={3}
                  className="text-sm bg-background"
                />
                <div className="flex gap-2">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!replyContent.trim()}
                    style={{ backgroundColor: "#ddb467" }}
                  >
                    Post Reply
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsReplying(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Render Replies */}
          {showReplies && replies && (
            <div className="mt-4 space-y-4 ml-4 sm:ml-8 border-l-2 pl-4">
              {replies.map((reply) => (
                <div key={reply.id} className="pt-2">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-xs">{reply.authorName}</span>
                    {reply.authorRole && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-primary/10 text-primary">
                        {reply.authorRole}
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground ml-auto">
                      {reply.createdAt
                        ? (typeof reply.createdAt === 'string'
                          ? new Date(reply.createdAt).toLocaleDateString()
                          : (reply.createdAt as any).toDate?.().toLocaleDateString() || 'Just now')
                        : 'Just now'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{reply.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
