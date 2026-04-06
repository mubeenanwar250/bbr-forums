"use client";

import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RootState, AppDispatch } from "@/store/store";
import { useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { useGetForumsQuery, useDeleteForumMutation } from "@/features/forumsApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateForumDialog } from "@/components/admin/CreateForumDialog";
import { EditForumDialog } from "@/components/admin/EditForumDialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Edit, MessageSquare, Plus, BarChart3 } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { Forum } from "@/types";
import Link from "next/link";
import { AuthGuard } from "@/components/auth/AuthGuard";

export default function OwnerDashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { data: forums, isLoading, error } = useGetForumsQuery(
    isAuthenticated && user ? { userId: user.id, userRole: user.role } : undefined
  );
  const [deleteForum] = useDeleteForumMutation();

  // Redirect if not authenticated or not an owner
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'owner') {
      router.push('/login');
    }
  }, [isAuthenticated, user, router]);

  // Enhanced error handling
  useEffect(() => {
    if (error) {
      console.error('Forums loading error:', error);
      // You can add toast notification here if needed
    }
  }, [error]);

  // Calculate statistics
  const stats = {
    totalForums: forums?.length || 0,
    totalLikes: forums?.reduce((sum, forum) => sum + (forum.likesCount || 0), 0) || 0,
    totalComments: forums?.reduce((sum, forum) => sum + (forum.commentsCount || 0), 0) || 0,
    avgLikes: forums?.length ? Math.round((forums.reduce((sum, forum) => sum + (forum.likesCount || 0), 0) / forums.length) * 10) / 10 : 0,
  };

  const handleDelete = async (forum: Forum) => {
    if (window.confirm(`Are you sure you want to delete "${forum.title}"?`)) {
      try {
        await deleteForum({ 
          id: forum.id, 
          userId: user!.id, 
          userRole: user!.role 
        }).unwrap();
        // Success message will be handled by the mutation
      } catch (error: any) {
        console.error('Failed to delete forum:', error);
        // You can add toast notification here if needed
        alert('Failed to delete forum. Please try again.');
      }
    }
  };

  if (!isAuthenticated || user?.role !== 'owner') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Redirecting..." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-20" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-12" />
                </CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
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
    <AuthGuard>
      <MainLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Owner Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Manage your forums and engage with your community.
            </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Forums</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalForums}</div>
                <p className="text-xs text-muted-foreground">Your active forums</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalLikes}</div>
                <p className="text-xs text-muted-foreground">Likes received</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Comments</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalComments}</div>
                <p className="text-xs text-muted-foreground">Comments posted</p>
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
              <CardTitle>Your Forums</CardTitle>
              <Button onClick={() => setIsDialogOpen(true)} style={{backgroundColor:"#ddb467"}}>
                <Plus className="h-4 w-4 mr-2" />
                Create Forum
              </Button>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                As an Owner, you can create, edit, and delete your own forums.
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
                    {forums?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                          No forums found. Create your first forum!
                        </TableCell>
                      </TableRow>
                    ) : (
                      forums?.map((forum) => (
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

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Button className="h-16 flex flex-col items-center justify-center gap-2" asChild>
                  <Link href="/forums">
                    <Plus className="h-6 w-6" />
                    <span>Browse All Forums</span>
                  </Link>
                </Button>
                <Button variant="outline" className="h-16 flex flex-col items-center justify-center gap-2" asChild>
                  <Link href="/signup">
                    <Plus className="h-6 w-6" />
                    <span>Invite New Owner</span>
                  </Link>
                </Button>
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
