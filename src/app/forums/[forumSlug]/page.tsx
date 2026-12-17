"use client";

import { use, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/layout/MainLayout";
import { useLikeForumMutation } from "@/features/forumsApi";
import { useRTDBRealtime } from "@/hooks/useRTDBRealtime";
<<<<<<< HEAD
import { auth, rtdb } from "@/config/firebase";
import { onAuthStateChanged } from "firebase/auth";
=======
import { rtdb } from "@/config/firebase";
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
import { ref, push, set, remove, serverTimestamp as rtdbTimestamp, runTransaction, get, onValue } from "firebase/database";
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
  const [commentInput, setCommentInput] = useState("");
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const [formKey, setFormKey] = useState(0);
  const router = useRouter();
  const { data: forums, loading: isLoadingForums, error: forumError } = useRTDBRealtime<Forum>('forums');

  const forum = useMemo(() => {
    if (!forums || !Array.isArray(forums)) return null;
    return (forums as Forum[]).find(f => f.slug === forumSlug) || null;
  }, [forums, forumSlug]);

  const isLoadingForum = isLoadingForums;

  // Real-time comments using RTDB
  const { data: comments, loading: isLoadingComments } = useRTDBRealtime<Comment>(
    forum ? `comments/${forum.id}` : ''
  );

  // Create a map of replies for each comment (using Firestore subcollections)
  // For now, we'll just handle comments as requested.
  const repliesMap = new Map<string, Reply[]>();

  // Real-time like count and user like status from RTDB
  const [rtdbLikesCount, setRtdbLikesCount] = useState<number | null>(null);
  const [isLikedByUser, setIsLikedByUser] = useState<boolean>(false);
  const [isLiking, setIsLiking] = useState(false);

  // Subscribe to real-time likes count from the forum object itself
  useEffect(() => {
    if (!forum?.id) return;
<<<<<<< HEAD
    let unsubCount = () => {};
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      unsubCount();
      if (!firebaseUser) return;
      const likesRef = ref(rtdb, `forums/${forum.id}/likesCount`);
      unsubCount = onValue(likesRef, (snap) => {
        const val = snap.val();
        setRtdbLikesCount(typeof val === 'number' ? val : (forum.likesCount || 0));
      });
    });
    return () => {
      unsubAuth();
      unsubCount();
    };
  }, [forum?.id, forum?.likesCount]);

  // Subscribe to real-time user like status once Firebase Auth is ready
=======
    const likesRef = ref(rtdb, `forums/${forum.id}/likesCount`);
    const unsub = onValue(likesRef, (snap) => {
      const val = snap.val();
      setRtdbLikesCount(typeof val === 'number' ? val : (forum.likesCount || 0));
    });
    return () => unsub();
  }, [forum?.id, forum?.likesCount]);

  // Subscribe to real-time user like status
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
  useEffect(() => {
    if (!forum?.id || !user?.id) {
      setIsLikedByUser(false);
      return;
    }
<<<<<<< HEAD

    let unsubLike = () => {};
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      unsubLike();
      if (!firebaseUser || firebaseUser.uid !== user.id) {
        setIsLikedByUser(false);
        return;
      }
      const userLikeRef = ref(rtdb, `forums/${forum.id}/likedBy/${user.id}`);
      unsubLike = onValue(userLikeRef, (snap) => {
        setIsLikedByUser(snap.exists() && snap.val() === true);
      });
    });

    return () => {
      unsubAuth();
      unsubLike();
    };
  }, [forum?.id, user?.id]);

  const handleLike = async () => {
    if (!isAuthenticated || !auth.currentUser) {
=======
    const userLikeRef = ref(rtdb, `forum_user_likes/${forum.id}/${user.id}`);
    const unsub = onValue(userLikeRef, (snap) => {
      setIsLikedByUser(snap.exists() && snap.val() === true);
    });
    return () => unsub();
  }, [forum?.id, user?.id]);

  const handleLike = async () => {
    if (!isAuthenticated) {
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
      toast.error('Please login to like forums');
      return;
    }
    if (!forum || !user) {
      toast.error('Forum not found');
      return;
    }

    setIsLiking(true);
    try {
<<<<<<< HEAD
      const userLikeRef = ref(rtdb, `forums/${forum.id}/likedBy/${user.id}`);
=======
      const userLikeRef = ref(rtdb, `forum_user_likes/${forum.id}/${user.id}`);
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
      const likesCountRef = ref(rtdb, `forums/${forum.id}/likesCount`);

      if (isLikedByUser) {
        // Unlike: remove user like key and decrement count
        await set(userLikeRef, null);
        await runTransaction(likesCountRef, (current) => {
          return Math.max(0, (current || 0) - 1);
        });
        toast.success('Forum unliked');
      } else {
        // Like: set user like key and increment count
        await set(userLikeRef, true);
        await runTransaction(likesCountRef, (current) => {
          return (current || 0) + 1;
        });
        toast.success('Forum liked');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update like');
    } finally {
      setIsLiking(false);
    }
  };

  const handleDeleteComment = async (commentId: string, commentUserId: string) => {
    console.log('Delete button clicked:', { commentId, commentUserId });

    if (!isAuthenticated) {
      toast.error('Please login to delete comments');
      return;
    }

    // Admin OR the original Author can delete
    const isAuthor = user?.id === commentUserId;
    const isAdmin = user?.role === 'admin';

    if (!isAdmin && !isAuthor) {
      toast.error('Only admins or the author can delete comments');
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
      const commentRef = ref(rtdb, `comments/${forum.id}/${commentId}`);
      await remove(commentRef);
      
      // Also cleanup replies for this comment
      const repliesRef = ref(rtdb, `forum_replies/${forum.id}/${commentId}`);
      await remove(repliesRef);
      
      // Decrement forum.commentsCount
      const forumCommentsCountRef = ref(rtdb, `forums/${forum.id}/commentsCount`);
      await runTransaction(forumCommentsCountRef, (current) => Math.max(0, (current || 0) - 1));
      
      toast.success('Comment deleted successfully');
    } catch (error: any) {
      console.error('Delete comment error:', error);
      toast.error(error.message || 'Failed to delete comment');
    }
  };

  const handleDeleteReply = async (commentId: string, replyId: string, replyUserId: string) => {
    if (!isAuthenticated) {
      toast.error('Please login to delete replies');
      return;
    }

    const isAuthor = user?.id === replyUserId;
    const isAdmin = user?.role === 'admin';

    if (!isAdmin && !isAuthor) {
      toast.error('Only admins or the author can delete replies');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this reply?')) {
      return;
    }

    try {
      if (!forum) return;
      const replyRef = ref(rtdb, `forum_replies/${forum.id}/${commentId}/${replyId}`);
      await remove(replyRef);
      
      // Decrement forum.repliesCount
      const forumRepliesCountRef = ref(rtdb, `forums/${forum.id}/repliesCount`);
      await runTransaction(forumRepliesCountRef, (current) => Math.max(0, (current || 0) - 1));
      
      toast.success('Reply deleted successfully');
    } catch (error: any) {
      console.error('Delete reply error:', error);
      toast.error(error.message || 'Failed to delete reply');
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login to comment');
      return;
    }

    if (!commentInput.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    const contentToSubmit = commentInput.trim();
    // Clear immediately for better UX
    setCommentInput('');
    setFormKey(prev => prev + 1);
    if (e.currentTarget) e.currentTarget.reset();

    try {
      if (!forum) return;

      const commentData = {
        forumId: forum.id,
        content: contentToSubmit,
        userId: user!.id,
        authorName: user!.name,
        authorRole: user!.role,
        createdAt: rtdbTimestamp(),
        likesCount: 0,
        repliesCount: 0,
      };

      const commentsRef = ref(rtdb, `comments/${forum.id}`);
      const newCommentRef = push(commentsRef);
      await set(newCommentRef, commentData);
      
      // Increment forum.commentsCount
      const forumCommentsCountRef = ref(rtdb, `forums/${forum.id}/commentsCount`);
      await runTransaction(forumCommentsCountRef, (current) => (current || 0) + 1);
      
      toast.success('Comment added successfully');
    } catch (error: any) {
      console.error('Error adding comment:', error);
      toast.error(error.message || 'Failed to add comment');
      // Optionally restore text on error if needed, but usually not expected on this platform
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
        createdAt: rtdbTimestamp(),
        likesCount: 0,
      };

      const repliesRef = ref(rtdb, `forum_replies/${forum.id}/${commentId}`);
      const newReplyRef = push(repliesRef);
      await set(newReplyRef, replyData);

      // Increment forum.repliesCount
      const forumRepliesCountRef = ref(rtdb, `forums/${forum.id}/repliesCount`);
      await runTransaction(forumRepliesCountRef, (current) => (current || 0) + 1);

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
          <Skeleton className="h-10 w-48 mb-4" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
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

              {/* Like Button - real-time via RTDB */}
              <Button
                variant={isLikedByUser ? "default" : "outline"}
                onClick={handleLike}
                disabled={!isAuthenticated || isLiking}
                className="flex items-center gap-2 w-full sm:w-auto transition-all"
              >
                <Heart className={`h-4 w-4 ${isLikedByUser ? 'fill-current' : ''} ${isLiking ? 'animate-pulse' : ''}`} />
                {rtdbLikesCount !== null ? rtdbLikesCount : (forum.likesCount || 0)}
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
                  key={formKey}
                  placeholder="Share your thoughts..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
                <Button type="submit" disabled={!commentInput.trim()} className="w-full sm:w-auto" style={{ backgroundColor: "#ddb467" }}>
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
                    handleDeleteReply={handleDeleteReply}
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
  handleDeleteReply,
  handleReply
}: {
  comment: Comment,
  forum: Forum,
  user: any,
  isAuthenticated: boolean,
  handleDeleteComment: (id: string, userId: string) => void,
  handleDeleteReply: (commentId: string, replyId: string, replyUserId: string) => void,
  handleReply: (id: string, content: string) => void
}) {
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [showReplies, setShowReplies] = useState(false);
  const [replyFormKey, setReplyFormKey] = useState(0);

  // Real-time replies from RTDB
  const { data: replies } = useRTDBRealtime<Reply>(
    `forum_replies/${forum.id}/${comment.id}`
  );

  const formatPostDate = (date: any) => {
    if (!date) return 'Just now';
    if (typeof date === 'number') return new Date(date).toLocaleDateString();
    if (typeof date === 'string') return new Date(date).toLocaleDateString();
    if (date.toDate) return date.toDate().toLocaleDateString();
    return 'Just now';
  };

  const formattedDate = formatPostDate(comment.createdAt);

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

            {/* Delete button - admin or author */}
            {isAuthenticated && (user?.role === 'admin' || user?.id === comment.userId) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteComment(comment.id, comment.userId)}
                className="text-xs text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-2"
                title="Delete comment"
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
                  const contentToSubmit = replyContent.trim();
                  // Clear immediately
                  setReplyContent("");
                  setReplyFormKey(prev => prev + 1);
                  setIsReplying(false);
                  setShowReplies(true);
                  
                  handleReply(comment.id, contentToSubmit);
                }}
                className="space-y-3"
              >
                <Textarea
                  key={replyFormKey}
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
                      {formatPostDate(reply.createdAt)}
                    </span>

                    {/* Delete reply button - admin or author */}
                    {isAuthenticated && (user?.role === 'admin' || user?.id === reply.userId) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteReply(comment.id, reply.id, reply.userId)}
                        className="text-destructive h-6 w-6 p-0 hover:bg-destructive/10"
                        title="Delete reply"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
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
