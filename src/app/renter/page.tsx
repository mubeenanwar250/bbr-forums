"use client";

import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RootState, AppDispatch } from "@/store/store";
import { useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { useRTDBRealtime } from "@/hooks/useRTDBRealtime";
import { rtdb } from "@/config/firebase";
import { ref, remove } from "firebase/database";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateForumDialog } from "@/components/admin/CreateForumDialog";
import { EditForumDialog } from "@/components/admin/EditForumDialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Edit, MessageSquare, Plus, BarChart3, Users } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { Forum } from "@/types";
import { AuthGuard } from "@/components/auth/AuthGuard";
import Link from "next/link";

export default function RenterDashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { data: allForums, loading: isLoading, error } = useRTDBRealtime<Forum>('forums');

  // Filter forums to only show the ones created by this renter
  const forums = Array.isArray(allForums) ? (allForums as Forum[]).filter((f: Forum) => f.createdBy === user?.id) : [];



  // Enhanced error handling
  useEffect(() => {
    if (error) {
      console.error('Forums loading error:', error);
      // You can add toast notification here if needed
    }
  }, [error]);

  // Calculate statistics
  const stats = {
    totalForums: forums.length,
    totalLikes: forums.reduce((sum: number, forum: Forum) => sum + (forum.likesCount || 0), 0),
    totalComments: forums.reduce((sum: number, forum: Forum) => sum + (forum.commentsCount || 0), 0),
    avgLikes: forums.length ? Math.round((forums.reduce((sum: number, forum: Forum) => sum + (forum.likesCount || 0), 0) / forums.length) * 10) / 10 : 0,
  };

  const handleDelete = async (forum: Forum) => {
    if (window.confirm(`Are you sure you want to delete "${forum.title}"?`)) {
      try {
        await remove(ref(rtdb, `forums/${forum.id}`));
        toast.success("Forum deleted successfully.");
      } catch (error) {
        console.error('Failed to delete forum:', error);
        toast.error("Failed to delete forum.");
      }
    }
  };


  if (!isAuthenticated || user?.role !== 'renter') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Redirecting..." />
      </div>
    );
  }


  if (error) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-destructive mb-2 text-lg">Error loading your forums</p>
          <p className="text-sm text-muted-foreground mb-4">
            {error && 'data' in error ? (error.data as any)?.message || 'Unable to connect to the server. Please check your internet connection.' : 'Unable to connect to the server. Please check your internet connection.'}
          </p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Try Again
          </Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <AuthGuard allowedRoles={['renter']}>

      <MainLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Renter Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Manage your forums and participate in community discussions.
            </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">My Forums</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalForums}</div>
                <p className="text-xs text-muted-foreground">Active forums</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Likes Received</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalLikes}</div>
                <p className="text-xs text-muted-foreground">Total likes</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Comments</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalComments}</div>
                <p className="text-xs text-muted-foreground">Posted comments</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Likes</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.avgLikes}</div>
                <p className="text-xs text-muted-foreground">Per forum</p>
              </CardContent>
            </Card>
          </div>

          {/* Forum Management */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>My Forums</CardTitle>
              <Button onClick={() => setIsDialogOpen(true)} style={{backgroundColor:"#ddb467"}}>
                <Plus className="h-4 w-4 mr-2" />
                Create Forum
              </Button>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                As a Renter, you can create and manage your own forums with limited permissions.
              </p>
              
              <div className="rounded-md border border-border/40">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Forum</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Likes</TableHead>
                      <TableHead>Comments</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {forums.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                          No forums found. Create your first forum to get started!
                        </TableCell>
                      </TableRow>
                    ) : (
                      forums.map((forum: Forum) => (
                        <TableRow key={forum.id}>
                          <TableCell className="font-medium">{forum.title}</TableCell>
                          <TableCell className="text-muted-foreground max-w-xs truncate">
                            {forum.description}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <span className="text-red-500">❤️</span>
                              {forum.likesCount || 0}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <span className="text-blue-500">💬</span>
                              {forum.commentsCount || 0}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {new Date(forum.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <EditForumDialog 
                                forumId={forum.id}
                                forumTitle={forum.title}
                                forumSlug={forum.slug}
                                forumDescription={forum.description}
                              />
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="text-destructive hover:bg-destructive/10"
                                onClick={() => handleDelete(forum)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>


        </div>
        
        <CreateForumDialog 
          open={isDialogOpen} 
          onOpenChange={setIsDialogOpen}
        />
      </MainLayout>
    </AuthGuard>
  );
}
