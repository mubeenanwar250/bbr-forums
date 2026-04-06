"use client";

import { use } from "react";
import MainLayout from "@/components/layout/MainLayout";
import { useGetUserByIdQuery } from "@/features/usersApi";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function UserProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  // Using username as ID for mocked data purposes
  const { data: user, isLoading } = useGetUserByIdQuery(username);

  if (isLoading) return <MainLayout><p>Loading profile...</p></MainLayout>;
  if (!user) return <MainLayout><p>User not found.</p></MainLayout>;

  return (
    <MainLayout>
      <div className="space-y-8">
        
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <Avatar className="h-32 w-32 border-4 border-background shadow-sm">
             <UserAvatar user={{ name: user.username, image: null }} />
          </Avatar>
          
          <div className="space-y-2 text-center md:text-left flex-1 mt-4 md:mt-0">
            <h1 className="text-3xl font-bold tracking-tight">{user.username}</h1>
            <p className="text-muted-foreground max-w-lg">
              {user.bio || "No bio provided."}
            </p>
            
            <div className="flex gap-4 items-center justify-center md:justify-start pt-2 text-sm text-muted-foreground">
               <span className="font-medium text-foreground">{user.posts || 0}</span> Posts
               <span>•</span>
               <span className="font-medium text-foreground">{user.reputation || 0}</span> Reputation
            </div>
          </div>
        </div>

        {/* User Activity Tabs */}
        <div className="pt-6">
           <Tabs defaultValue="threads" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
              <TabsTrigger value="threads">Recent Threads</TabsTrigger>
              <TabsTrigger value="replies">Recent Replies</TabsTrigger>
            </TabsList>
            <TabsContent value="threads" className="pt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Threads</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground italic">No recent threads.</p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="replies" className="pt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Replies</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground italic">No recent replies.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

      </div>
    </MainLayout>
  );
}
// Needed an import for Avatar that I forgot to add in the component layout, but since we have UserAvatar it uses Avatar internally, let's fix that.
