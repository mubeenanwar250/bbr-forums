import Link from "next/link";
import { MessageSquare, User, Heart, MessageCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store/store";
import { Forum } from "@/types";
import { useLikeForumMutation } from "@/features/forumsApi";
import { toast } from "sonner";

export function ForumCard({ forum }: { forum: Forum }) {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [likeForum, { isLoading }] = useLikeForumMutation();
  const dispatch = useDispatch();

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'owner':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'renter':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please login to like forums');
      return;
    }

    try {
      await likeForum({ forumId: forum.id }).unwrap();
      toast.success(forum.isLiked ? 'Forum unliked' : 'Forum liked');
    } catch (error: any) {
      toast.error(error.message || 'Failed to like forum');
    }
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:scale-[1.02] border-border/50 bg-card dark:bg-[#1e1e1e] shadow-lg rounded-xl">
      {/* Top Banner section */}
      <div className="h-24 sm:h-32 w-full bg-muted dark:bg-gradient-to-br dark:from-[#1a1a1a] dark:to-[#2a2a2a] relative border-b border-border/40">
        <div className="absolute inset-0 opacity-10 dark:opacity-20 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]" />
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex items-center gap-1 sm:gap-2">
            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50">
               <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
            </div>
            {forum.authorRole && (
              <span className="text-primary-foreground dark:text-white text-[10px] sm:text-xs font-semibold bg-primary dark:bg-[#111]/80 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded"
              style={{backgroundColor:"#ddb467"}}
              >
                {forum.authorRole}
              </span>
            )}
        </div>
      </div>
      
      <CardHeader className="pb-2 pt-3 sm:pt-4 px-4 sm:px-6">
        <div className="flex justify-between items-start mb-2">
          <CardTitle className="text-lg sm:text-xl font-bold text-foreground line-clamp-2">
            <Link href={`/forums/${forum.slug || forum.id}`} className="hover:text-primary transition-colors">
              {forum.title || forum.name}
            </Link>
          </CardTitle>
          <div className="bg-primary/20 text-primary border border-primary/30 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded-full flex items-center gap-1 flex-shrink-0 ml-2">
             <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-primary animate-pulse" />
             <span className="hidden sm:inline">Active</span>
             <span className="sm:hidden">●</span>
          </div>
        </div>
        <CardDescription className="text-muted-foreground text-sm line-clamp-2 min-h-[32px] sm:min-h-[40px]">
          {forum.description}
        </CardDescription>
        
        {/* Author Info */}
        {forum.authorName && (
          <div className="flex flex-wrap items-center gap-1 sm:gap-2 mt-2">
            <User className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            <span className="text-xs text-muted-foreground">Posted by {forum.authorName}</span>
            {forum.authorRole && (
              <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(forum.authorRole)}`}>
                {forum.authorRole}
              </span>
            )}
            <span className="text-xs text-muted-foreground">
              {new Date(forum.createdAt).toLocaleDateString()}
            </span>
          </div>
        )}
      </CardHeader>
      
      <CardContent className="mt-auto pt-3 sm:pt-4 pb-3 sm:pb-4 px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border/40 pt-3 sm:pt-4">
          <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-4">
            {/* Like Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              disabled={!isAuthenticated || isLoading}
              className={`flex items-center gap-1 text-xs h-8 px-2 ${
                forum.isLiked 
                  ? 'text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Heart className={`h-3 w-3 sm:h-4 sm:w-4 ${forum.isLiked ? 'fill-current' : ''} ${isLoading ? 'animate-pulse' : ''}`} />
              <span className="text-xs">{forum.likesCount || 0}</span>
            </Button>
            
            {/* Comments Count */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs">{forum.commentsCount || 0}</span>
            </div>
            
            {/* Categories */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs">{forum.categoryCount || 0}</span>
            </div>
          </div>
          
          <Link 
            href={`/forums/${forum.slug || forum.id}`} 
            className="text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground px-3 sm:px-4 py-2 rounded transition-colors text-center"
            style={{backgroundColor:"#ddb467"}}
          >
            View Forum
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
