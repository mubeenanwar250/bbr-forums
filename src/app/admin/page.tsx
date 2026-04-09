"use client";

import { useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/store/store";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import MainLayout from "@/components/layout/MainLayout";
import { rtdb } from "@/config/firebase";
import { ref, remove } from "firebase/database";
import { useRTDBRealtime } from "@/hooks/useRTDBRealtime";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreateForumDialog } from "@/components/admin/CreateForumDialog";
import { EditForumDialog } from "@/components/admin/EditForumDialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Edit, Users, MessageSquare, Eye } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { Forum, User } from "@/types";
import { AuthGuard } from "@/components/auth/AuthGuard";

export default function AdminPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  
  const { data: forums, loading: forumsLoading, error: forumsError } = useRTDBRealtime<Forum>('forums');
  const { data: users, loading: usersLoading } = useRTDBRealtime<User>('users');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Filter out any invalid forum objects (like those missing IDs)
  const validForums = Array.isArray(forums) ? forums as Forum[] : [];

  // Calculate statistics
  const stats = {
    totalForums: validForums.length,
    ownerForums: validForums.filter(f => f.authorRole === 'owner').length,
    renterForums: validForums.filter(f => f.authorRole === 'renter').length,
    adminForums: validForums.filter(f => f.authorRole === 'admin').length,
    totalUsers: users?.length || 0,
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (userId === user?.id) {
      toast.error("You cannot delete your own account.");
      return;
    }

    if (window.confirm(`Are you sure you want to delete user "${userName}"? This will permanently remove their access and profile.`)) {
      try {
        // 1. Delete from Firebase Authentication via Next.js API route
        const response = await fetch(`/api/admin/delete-user/${userId}`, {
          method: 'DELETE',
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to delete user from Authentication');
        }

        console.log('Auth deletion result:', data.message);

        // 2. Delete from Realtime Database
        const userRef = ref(rtdb, `users/${userId}`);
        await remove(userRef);
        
        toast.success(`User "${userName}" has been completely removed.`);
      } catch (error: any) {
        console.error('Failed to delete user:', error);
        toast.error(`Error: ${error.message}`);
      }
    }
  };

  const handleDelete = async (forum: Forum) => {
    if (window.confirm(`Are you sure you want to delete "${forum.title}"?`)) {
      try {
        const forumRef = ref(rtdb, `forums/${forum.id}`);
        await remove(forumRef);
        
        // Also cleanup comments/replies/likes for this forum if you want consistency 
        // (already implemented in forum page delete actions)
        
        console.log('Forum deleted successfully from RTDB');
      } catch (error: any) {
        console.error('Failed to delete forum:', error);
        alert('Failed to delete forum. Please try again.');
      }
    }
  };

  const handleEditForum = (forum: Forum) => {
    // This will be handled by the EditForumDialog component
    console.log('Editing forum:', forum);
  };

  if (forumsLoading || usersLoading) {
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

  if (forumsError) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <div className="text-center py-8">
            <p className="text-destructive mb-2 text-lg">Error loading forums</p>
            <p className="text-sm text-muted-foreground mb-4">
              {forumsError && typeof forumsError === 'object' && 'message' in (forumsError as any)
                ? String((forumsError as any).message)
                : 'Unable to connect to server. Please check your internet connection.'}
            </p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <AuthGuard allowedRoles={['admin']}>

      <MainLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Manage all forums and users in the platform.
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
                <p className="text-xs text-muted-foreground">All forums in platform</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Owner Forums</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.ownerForums}</div>
                <p className="text-xs text-muted-foreground">Created by owners</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Renter Forums</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.renterForums}</div>
                <p className="text-xs text-muted-foreground">Created by renters</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">Registered users</p>
              </CardContent>
            </Card>
          </div>

          {/* Forum Management */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Forum Management</CardTitle>
              <Button onClick={() => setIsDialogOpen(true)} style={{backgroundColor:"#ddb467"}}>Create Forum</Button>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Admin can view, edit, and delete any forum regardless of creator.
              </p>
              
              <div className="rounded-md border border-border/40">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {validForums.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                          No forums found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      validForums.map((forum) => (
                        <TableRow key={forum.id}>
                          <TableCell className="font-medium">{forum.title}</TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              forum.authorRole === 'admin' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                              forum.authorRole === 'owner' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                              'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            }`}>
                              {forum.authorRole}
                            </span>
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

          {/* User Management */}
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                View all registered users and their roles.
              </p>
              <div className="rounded-md border border-border/40">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users?.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            u.role === 'admin' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                            u.role === 'owner' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                            'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          }`}>
                            {u.role}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {(() => {
                            if (!u.createdAt) return 'N/A';
                            
                            // Handle Firebase/Firestore Timestamp objects
                            if (typeof u.createdAt === 'object' && 'seconds' in u.createdAt) {
                              return new Date((u.createdAt as any).seconds * 1000).toLocaleDateString();
                            }
                            
                            // Handle string or number
                            const date = new Date(u.createdAt);
                            return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
                          })()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => handleDeleteUser(u.id, u.name)}
                            disabled={u.id === user?.id}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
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
