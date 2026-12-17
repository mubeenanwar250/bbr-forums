"use client";

import MainLayout from "@/components/layout/MainLayout";
import { useGetNotificationsQuery } from "@/features/notificationsApi";
import { Card, CardContent } from "@/components/ui/card";
import { Bell } from "lucide-react";

export default function NotificationsPage() {
  const { data: notifications, isLoading } = useGetNotificationsQuery();

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-2">
            Stay updated with your latest activity.
          </p>
        </div>

        <div className="space-y-4 max-w-2xl">
          {isLoading ? (
             <p>Loading notifications...</p>
          ) : notifications?.length ? (
            notifications.map((notif) => (
              <Card key={notif.id} className={notif.read ? "opacity-60" : "border-primary/50"}>
                <CardContent className="flex items-center gap-4 py-4">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <Bell className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{notif.message}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-muted-foreground py-8">No new notifications.</p>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
