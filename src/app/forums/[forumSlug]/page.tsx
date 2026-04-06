"use client";

import { useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { use } from "react";
import MainLayout from "@/components/layout/MainLayout";
import { useGetForumByIdQuery, useGetCommentsQuery, useCreateCommentMutation, useGetRepliesQuery, useCreateReplyMutation, useLikeForumMutation, useDeleteCommentMutation } from "@/features/forumsApi";
import { ForumCard } from "@/components/forum/ForumCard";
import { ForumCardSkeleton } from "@/components/forum/ForumCardSkeleton";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Heart, MessageCircle, User, Trash2 } from "lucide-react";
import Link from "next/link";
import { Forum, Comment } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function SingleForumPage({ params }: { params: Promise<{ forumSlug: string }> }) {
  const { forumSlug } = use(params);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [comment, setComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const router = useRouter();
  
  const { data: forum, isLoading: isLoadingForum, error: forumError } = useGetForumByIdQuery(forumSlug);
  const { data: comments, isLoading: isLoadingComments } = useGetCommentsQuery(forum?.id || '', {
    skip: !forum?.id,
  });
  const [createComment, { isLoading: isCreatingComment }] = useCreateCommentMutation();
  const [createReply, { isLoading: isCreatingReply }] = useCreateReplyMutation();
  const [likeForum, { isLoading: isLiking }] = useLikeForumMutation();
  const [deleteComment] = useDeleteCommentMutation();

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to like forums');
      return;
    }

    try {
      await likeForum({ forumId: forum!.id }).unwrap();
      toast.success(forum!.isLiked ? 'Forum unliked' : 'Forum liked');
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
      console.log('Calling deleteComment mutation with:', { commentId, userId: user!.id, userRole: user!.role });
      await deleteComment({ 
        commentId, 
        userId: user!.id, 
        userRole: user!.role 
      }).unwrap();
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
      await createComment({
        forumId: forum!.id,
        content: comment.trim(),
      }).unwrap();
      
      setComment('');
      toast.success('Comment added successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add comment');
    }
  };

  const handleReply = async (commentId: string) => {
    if (!isAuthenticated) {
      toast.error('Please login to reply');
      return;
    }

    if (!replyContent.trim()) {
      toast.error('Reply cannot be empty');
      return;
    }

    try {
      await createReply({
        forumId: forum!.id,
        commentId,
        content: replyContent.trim(),
      }).unwrap();
      
      setReplyContent('');
      setReplyingTo(null);
      toast.success('Reply added successfully');
    } catch (error: any) {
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
                <Button type="submit" disabled={isCreatingComment || !comment.trim()} className="w-full sm:w-auto" style={{backgroundColor:"#ddb467"}}>
                  {isCreatingComment ? 'Posting...' : 'Post Comment'}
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
                {/* Sort comments: latest first, then older */}
                {[...comments]
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .reverse()
                  .map((comment) => (
                  <div key={comment.id} className="border-b pb-4 last:border-b-0">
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
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground break-words">{comment.content}</p>
                        
                        {/* Reply Button and Replies Count */}
                        <div className="flex items-center gap-4">
                          {isAuthenticated && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                              className="text-xs"
                            >
                              {replyingTo === comment.id ? 'Cancel' : 'Reply'}
                            </Button>
                          )}
                          
                          {/* Delete button - admin only */}
                          {isAuthenticated && user?.role === 'admin' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteComment(comment.id, comment.userId)}
                              className="text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                              title="Delete comment (Admin)"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                          
                          {(comment.replies && comment.replies.length > 0) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleReplies(comment.id)}
                              className="text-xs"
                            >
                              {expandedReplies.has(comment.id) ? 'Hide' : `Show ${comment.replies.length} ${comment.replies.length === 1 ? 'Reply' : 'Replies'}`}
                            </Button>
                          )}
                        </div>

                        {/* Reply Form */}
                        {replyingTo === comment.id && (
                          <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                            <form onSubmit={(e) => { e.preventDefault(); handleReply(comment.id); }} className="space-y-3">
                              <Textarea
                                placeholder="Write a reply..."
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                rows={3}
                                className="text-sm"
                              />
                              <div className="flex gap-2">
                                <Button
                                  type="submit"
                                  size="sm"
                                  disabled={isCreatingReply || !replyContent.trim()}
                                >
                                  {isCreatingReply ? 'Posting...' : 'Post Reply'}
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setReplyingTo(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </form>
                          </div>
                        )}

                        {/* Replies Display */}
                        {comment.replies && comment.replies.length > 0 && expandedReplies.has(comment.id) && (
                          <div className="mt-4 space-y-3 pl-8 border-l-2 border-muted">
                            {comment.replies.map((reply) => (
                              <div key={reply.id} className="bg-muted/30 rounded-lg p-3">
                                <div className="flex items-start gap-2">
                                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                                    <User className="h-3 w-3 text-primary" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="font-medium text-sm">{reply.authorName}</span>
                                      {reply.authorRole && (
                                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-primary">
                                          {reply.authorRole}
                                        </span>
                                      )}
                                      <span className="text-xs text-muted-foreground">
                                        {new Date(reply.createdAt).toLocaleDateString()}
                                      </span>
                                    </div>
                                    <p className="text-xs">{reply.content}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No comments yet. Be the first to share your thoughts!
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
